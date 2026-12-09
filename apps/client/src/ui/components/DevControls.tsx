import { type JSX, Portal } from "@solidjs/web";
import webCss from "@ui-sdk/core/web.css?inline";
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@ui-sdk/solid/collapsible";
import {
    Combobox,
    ComboboxContent,
    ComboboxEmpty,
    ComboboxInput,
    ComboboxItem,
    ComboboxItemIcon,
    ComboboxItemText,
    ComboboxList,
    ComboboxTrigger,
} from "@ui-sdk/solid/combobox";
import { NumberInput, NumberInputControl, NumberInputGroup } from "@ui-sdk/solid/number-input";
import { Slider, SliderControl, SliderIndicator, SliderThumb, SliderTrack } from "@ui-sdk/solid/slider";
import { Switch, SwitchThumb } from "@ui-sdk/solid/switch";
import { For, Show } from "solid-js";
import devPanelCss from "../../../css/devPanel.css?inline";
import type { ConfigManager } from "../../config.ts";

// The parts of the dev tools' panels: the in-game editor (DevMenu.tsx) and the building editor.
// They render in a shadow root with ui-sdk's own look (web.css) and css/devPanel.css.

/** "showGraph" -> "Show Graph" */
export function camelCaseToText(str: string) {
    return str.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase());
}

export function Folder(props: { title: string; open?: boolean; children: JSX.Element }) {
    return (
        <Collapsible class="folder" defaultOpen={props.open ?? true}>
            <CollapsibleTrigger>{props.title}</CollapsibleTrigger>
            <CollapsiblePanel>{props.children}</CollapsiblePanel>
        </Collapsible>
    );
}

export function SwitchRow(props: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
    return (
        <label class="row">
            {props.label}
            <Switch checked={props.checked} onCheckedChange={props.onChange}>
                <SwitchThumb />
            </Switch>
        </label>
    );
}

interface NumberProps {
    label: string;
    value: number;
    min: number;
    max: number;
    step: number;
    onChange: (value: number) => void;
}

export function NumberField(props: NumberProps) {
    return (
        <NumberInput
            value={props.value}
            min={props.min}
            max={props.max}
            step={props.step}
            format={{ maximumFractionDigits: 2, useGrouping: false }}
            onValueCommit={(value) => {
                if (value !== null) props.onChange(value);
            }}
        >
            <NumberInputGroup>
                <NumberInputControl aria-label={props.label} />
            </NumberInputGroup>
        </NumberInput>
    );
}

/** a slider and, unless `field` is false, a field to type the value */
export function RangeRow(props: NumberProps & { field?: boolean; children?: JSX.Element }) {
    return (
        <div class="row">
            <Slider
                min={props.min}
                max={props.max}
                step={props.step}
                value={props.value}
                onValueChange={(value) => {
                    if (typeof value === "number") props.onChange(value);
                }}
            >
                <SliderControl>
                    <SliderTrack>
                        <SliderIndicator />
                        <SliderThumb aria-label={props.label} />
                    </SliderTrack>
                </SliderControl>
            </Slider>
            <Show when={props.field ?? true}>
                <NumberField {...props} />
            </Show>
            {props.children}
        </div>
    );
}

/** an entry of a Picker */
export interface PickerOption {
    value: string;
    label: string;
    /** an image beside the label, or "" */
    icon: string;
}

/** a searchable list (loot, roles, map objects), with icons */
export function Picker(props: {
    label: string;
    placeholder: string;
    options: PickerOption[];
    value: string;
    onChange: (value: string) => void;
}) {
    const selected = () => props.options.find((option) => option.value === props.value);
    return (
        <Combobox
            value={selected() ? props.value : null}
            itemToLabel={(value) => props.options.find((option) => option.value === value)?.label ?? value}
            autoHighlight
            onValueChange={(value) => {
                if (value !== null) props.onChange(value);
            }}
        >
            <div class="picker">
                <Show when={selected()?.icon}>{(icon) => <img class="icon" src={icon()} alt="" />}</Show>
                <ComboboxInput aria-label={props.label} placeholder={props.placeholder} />
                <ComboboxTrigger aria-label={`Show ${props.label.toLowerCase()}`} />
            </div>
            <ComboboxContent>
                <ComboboxEmpty>No matches</ComboboxEmpty>
                <ComboboxList>
                    <For each={props.options}>
                        {(option) => (
                            <ComboboxItem value={option.value} label={option.label} keywords={[option.value]}>
                                <Show when={option.icon}>
                                    <ComboboxItemIcon>
                                        <img class="icon" src={option.icon} alt="" loading="lazy" />
                                    </ComboboxItemIcon>
                                </Show>
                                <ComboboxItemText />
                            </ComboboxItem>
                        )}
                    </For>
                </ComboboxList>
            </ComboboxContent>
        </Combobox>
    );
}

/** a tree of on / off flags, like the debugRenderer and debugHUD configs */
export interface Flags {
    [key: string]: boolean | Flags;
}

export type FlagsKey = "debugRenderer" | "debugHUD";

const asFlags = (value: boolean | Flags | undefined) => (typeof value === "object" ? value : undefined);

/** writes one flag of the debugRenderer / debugHUD config */
function setFlag(config: ConfigManager, key: FlagsKey, path: string[], value: boolean) {
    const flags = structuredClone(config.get(key)!);
    let node: Flags = flags;
    for (const step of path.slice(0, -1)) {
        const next = node[step];
        if (typeof next !== "object") return;
        node = next;
    }
    node[path[path.length - 1]] = value;
    config.set(key, flags);
}

function FlagList(props: {
    shape: Flags;
    value: Flags | undefined;
    path: string[];
    labels: Record<string, string>;
    onChange: (path: string[], value: boolean) => void;
}) {
    return (
        <For each={Object.entries(props.shape)}>
            {([key, shape]) => {
                const path = [...props.path, key];
                const label = props.labels[key] ?? camelCaseToText(key);
                if (typeof shape === "object") {
                    return (
                        <Folder title={label}>
                            <FlagList {...props} shape={shape} value={asFlags(props.value?.[key])} path={path} />
                        </Folder>
                    );
                }
                return (
                    <SwitchRow
                        label={label}
                        checked={props.value?.[key] === true}
                        onChange={(on) => props.onChange(path, on)}
                    />
                );
            }}
        </For>
    );
}

/**
 * Switches for each flag of a config's default `shape` (so keys renamed since a config was saved
 * don't show), and a folder for each nested group.
 */
export function FlagSwitches(props: {
    config: ConfigManager;
    configKey: FlagsKey;
    shape: Flags;
    labels?: Record<string, string>;
}) {
    return (
        <FlagList
            shape={props.shape}
            value={props.config.state[props.configKey]}
            path={[]}
            labels={props.labels ?? {}}
            onChange={(path, on) => setFlag(props.config, props.configKey, path, on)}
        />
    );
}

const sheet = new CSSStyleSheet();
sheet.replaceSync(webCss + devPanelCss);

const isTextField = (el: EventTarget | undefined) =>
    el instanceof HTMLInputElement && el.type !== "range" && el.type !== "checkbox";

/**
 * A panel in its own shadow root, so ui-sdk's web.css and the game's stylesheets never meet.
 * `class` goes on the host, for the page to place it. The game reads the mouse, the wheel and
 * keys on window, so presses on the panel stop at its host, keys typed into a field never reach
 * the binds, and a pressed button, switch or slider gives focus back to the game, or Space, Enter
 * or the arrows would press it again while you play.
 */
export function DevPanel(props: { class: string; children: JSX.Element }) {
    const host = document.createElement("div");
    host.className = props.class;
    const shadow = host.attachShadow({ mode: "open" });
    shadow.adoptedStyleSheets = [sheet];
    const mount = document.createElement("div");
    shadow.append(mount);

    const stop = (e: Event) => e.stopPropagation();
    for (const type of ["mousedown", "mouseup", "pointerdown", "wheel", "touchstart"]) {
        host.addEventListener(type, stop);
    }
    const keepTyping = (e: Event) => {
        if (isTextField(e.composedPath()[0])) e.stopPropagation();
    };
    host.addEventListener("keydown", keepTyping);
    host.addEventListener("keyup", keepTyping);
    host.addEventListener("pointerup", () => {
        const el = shadow.activeElement;
        if (el instanceof HTMLElement && !isTextField(el) && !el.closest("[data-slot^='combobox']")) el.blur();
    });

    return (
        <>
            {host}
            <Portal mount={mount}>{props.children}</Portal>
        </>
    );
}
