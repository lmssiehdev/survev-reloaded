import type { JSX } from "@solidjs/web";
import { util } from "@survev/shared/utils/util.ts";
import { Button } from "@ui-sdk/solid/button";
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
import { Tabs, TabsList, TabsPanel, TabsTab } from "@ui-sdk/solid/tabs";
import { createSignal, For, Show } from "solid-js";
import { config } from "../../appConfig.ts";
import { debugHUDConfig, debugRendererConfig } from "../../config.ts";
import {
    type DebugTools,
    devEditor,
    type EditorAction,
    editorLoot,
    type EditorOption,
    editorRoles,
} from "../../debug/editor.ts";
import { editing } from "../hudLayout.ts";

/** a tree of on / off flags, like the debugRenderer and debugHUD configs */
interface Flags {
    [key: string]: boolean | Flags;
}

type FlagsKey = "debugRenderer" | "debugHUD";

type NumberTool = { [K in keyof DebugTools]: DebugTools[K] extends number ? K : never }[keyof DebugTools];
type BoolTool = { [K in keyof DebugTools]: DebugTools[K] extends boolean ? K : never }[keyof DebugTools];

const maxSeed = 2 ** 32 - 1;

const tabs = [
    { value: "tools", label: "Tools" },
    { value: "render", label: "Render" },
    { value: "hud", label: "HUD" },
] as const;

const valueTools: {
    title: string;
    value: NumberTool;
    enabled: BoolTool;
    min: number;
    max: number;
    step: number;
    open: boolean;
}[] = [
    { title: "Zoom", value: "zoom", enabled: "zoomEnabled", min: 1, max: 255, step: 1, open: true },
    { title: "Speed", value: "speed", enabled: "speedEnabled", min: 1, max: 255, step: 1, open: true },
    {
        title: "Game Speed",
        value: "gameSpeed",
        enabled: "gameSpeedEnabled",
        min: 0.01,
        max: 10,
        step: 0.01,
        open: false,
    },
];

const toggles: { key: BoolTool; label: string }[] = [
    { key: "noClip", label: "No Clip" },
    { key: "teleportToPings", label: "Teleport To Pings" },
    { key: "godMode", label: "God Mode" },
    { key: "moveObjs", label: "Move Objects" },
    { key: "preventGameStart", label: "Prevent Game Start" },
];

function setTool<K extends keyof DebugTools>(key: K, value: DebugTools[K]) {
    devEditor()?.setTool(key, value);
}

/** "showGraph" -> "Show Graph" */
function camelCaseToText(str: string) {
    return str.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase());
}

/** the game reads the mouse, the wheel and keys on window: the menu must not shoot or zoom */
const stop = (e: Event) => e.stopPropagation();

const isTextField = (el: EventTarget | null) =>
    el instanceof HTMLInputElement && el.type !== "range" && el.type !== "checkbox";

/** keys typed into a field (loot names, seeds) must not move the player or press binds */
function keepTyping(e: KeyboardEvent) {
    if (isTextField(e.target)) e.stopPropagation();
}

/**
 * A pressed button, switch or slider keeps focus, so Space, Enter or the arrows would press it
 * again while you play: once a press ends, focus goes back to the game. Fields and the pickers
 * keep it.
 */
function releaseFocus() {
    const el = document.activeElement;
    if (el instanceof HTMLElement && !isTextField(el) && !el.closest(".dev-picker, .dev-picker-content")) {
        el.blur();
    }
}

function Chevron() {
    return (
        <svg class="dev-chevron" viewBox="0 0 24 24" aria-hidden="true">
            <path d="m6 9 6 6 6-6" />
        </svg>
    );
}

function Folder(props: { title: string; open?: boolean; children: JSX.Element }) {
    return (
        <Collapsible class="dev-folder" defaultOpen={props.open ?? true}>
            <CollapsibleTrigger class="dev-folder-title">
                {props.title}
                <Chevron />
            </CollapsibleTrigger>
            <CollapsiblePanel class="dev-folder-body">{props.children}</CollapsiblePanel>
        </Collapsible>
    );
}

function SwitchRow(props: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
    return (
        <label class="dev-row">
            <span class="dev-label">{props.label}</span>
            <Switch class="dev-switch" checked={props.checked} onCheckedChange={props.onChange}>
                <SwitchThumb class="dev-switch-thumb" />
            </Switch>
        </label>
    );
}

function NumberField(props: {
    label: string;
    value: number;
    min: number;
    max: number;
    step: number;
    class?: string;
    onChange: (value: number) => void;
}) {
    return (
        <NumberInput
            class={["dev-number", props.class]}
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
                <NumberInputControl class="dev-input" aria-label={props.label} />
            </NumberInputGroup>
        </NumberInput>
    );
}

/** a server-side override: an on / off switch and its value, as a slider and a field */
function ValueTool(props: (typeof valueTools)[number]) {
    const tools = () => config.state.debugTools;
    return (
        <Folder title={props.title} open={props.open}>
            <SwitchRow
                label="Enabled"
                checked={tools()[props.enabled]}
                onChange={(on) => setTool(props.enabled, on)}
            />
            <div class="dev-row">
                <Slider
                    class="dev-slider"
                    min={props.min}
                    max={props.max}
                    step={props.step}
                    value={tools()[props.value]}
                    onValueChange={(value) => {
                        if (typeof value === "number") setTool(props.value, value);
                    }}
                >
                    <SliderControl class="dev-slider-control">
                        <SliderTrack class="dev-slider-track">
                            <SliderIndicator class="dev-slider-indicator" />
                            <SliderThumb class="dev-slider-thumb" aria-label={props.title} />
                        </SliderTrack>
                    </SliderControl>
                </Slider>
                <NumberField
                    label={props.title}
                    class="dev-number-small"
                    value={tools()[props.value]}
                    min={props.min}
                    max={props.max}
                    step={props.step}
                    onChange={(value) => setTool(props.value, value)}
                />
            </div>
        </Folder>
    );
}

/** a searchable list of loot or roles, with their icons */
function Picker(props: {
    label: string;
    placeholder: string;
    options: EditorOption[];
    value: string;
    onChange: (value: string) => void;
}) {
    const [field, setField] = createSignal<HTMLDivElement | null>(null);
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
            <div ref={setField} class="dev-picker">
                <span class="dev-icon">
                    <Show when={selected()?.icon}>{(icon) => <img src={icon()} alt="" />}</Show>
                </span>
                <ComboboxInput class="dev-input" aria-label={props.label} placeholder={props.placeholder} />
                <ComboboxTrigger class="dev-picker-trigger" aria-label={`Show ${props.label.toLowerCase()}`}>
                    <Chevron />
                </ComboboxTrigger>
            </div>
            <ComboboxContent class="dev-picker-content" anchor={field()} sideOffset={4}>
                <ComboboxEmpty class="dev-picker-empty">No matches</ComboboxEmpty>
                <ComboboxList>
                    <For each={props.options}>
                        {(option) => (
                            <ComboboxItem
                                class="dev-picker-item"
                                value={option.value}
                                label={option.label}
                                keywords={[option.value]}
                            >
                                <ComboboxItemIcon class="dev-icon">
                                    <Show when={option.icon}>
                                        <img src={option.icon} alt="" loading="lazy" />
                                    </Show>
                                </ComboboxItemIcon>
                                <ComboboxItemText />
                            </ComboboxItem>
                        )}
                    </For>
                </ComboboxList>
            </ComboboxContent>
        </Combobox>
    );
}

function ToolsTab() {
    const tools = () => config.state.debugTools;
    const request = (action: EditorAction) => devEditor()?.request(action);
    return (
        <>
            <For each={valueTools}>{(tool) => <ValueTool {...tool} />}</For>
            <Folder title="Loot">
                <div class="dev-row">
                    <Picker
                        label="Loot"
                        placeholder="Search loot…"
                        options={editorLoot}
                        value={tools().loot}
                        onChange={(loot) => {
                            setTool("loot", loot);
                            request("spawnLoot");
                        }}
                    />
                    <Button class="dev-button" disabled={!tools().loot} onClick={() => request("spawnLoot")}>
                        Spawn
                    </Button>
                </div>
            </Folder>
            <Folder title="Map" open={false}>
                <div class="dev-row">
                    <span class="dev-label">Seed</span>
                    <NumberField
                        label="Map seed"
                        value={tools().mapSeed}
                        min={1}
                        max={maxSeed}
                        step={1}
                        onChange={(seed) => setTool("mapSeed", seed)}
                    />
                </div>
                <div class="dev-buttons">
                    <Button class="dev-button" onClick={() => request("loadNewMap")}>Generate</Button>
                    <Button
                        class="dev-button"
                        onClick={() => {
                            setTool("mapSeed", util.randomInt(1, maxSeed));
                            request("loadNewMap");
                        }}
                    >
                        Random
                    </Button>
                </div>
            </Folder>
            <Folder title="Role" open={false}>
                <div class="dev-row">
                    <Picker
                        label="Role"
                        placeholder="Search roles…"
                        options={editorRoles}
                        value={tools().role}
                        onChange={(role) => setTool("role", role)}
                    />
                    <Button class="dev-button" onClick={() => request("promoteToRole")}>Promote</Button>
                </div>
            </Folder>
            <Folder title="Toggles">
                <For each={toggles}>
                    {(toggle) => (
                        <SwitchRow
                            label={toggle.label}
                            checked={tools()[toggle.key]}
                            onChange={(on) => setTool(toggle.key, on)}
                        />
                    )}
                </For>
                <div class="dev-buttons">
                    <Button class="dev-button" onClick={() => request("toggleLayer")}>Switch Layers</Button>
                </div>
            </Folder>
        </>
    );
}

const asFlags = (value: boolean | Flags | undefined) => (typeof value === "object" ? value : undefined);

/** writes one flag of the debugRenderer / debugHUD config */
function setFlag(key: FlagsKey, path: string[], value: boolean) {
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

/**
 * Switches for each flag of `shape` (the default config, so keys renamed since a config was
 * saved don't show), and a folder for each nested group.
 */
function FlagList(props: {
    shape: Flags;
    value: Flags | undefined;
    path: string[];
    onChange: (path: string[], value: boolean) => void;
}) {
    return (
        <For each={Object.entries(props.shape)}>
            {([key, shape]) => {
                const path = [...props.path, key];
                if (typeof shape === "object") {
                    return (
                        <Folder title={camelCaseToText(key)}>
                            <FlagList
                                shape={shape}
                                value={asFlags(props.value?.[key])}
                                path={path}
                                onChange={props.onChange}
                            />
                        </Folder>
                    );
                }
                return (
                    <SwitchRow
                        label={camelCaseToText(key)}
                        checked={props.value?.[key] === true}
                        onChange={(on) => props.onChange(path, on)}
                    />
                );
            }}
        </For>
    );
}

function FlagsTab(props: { configKey: FlagsKey; shape: Flags }) {
    return (
        <FlagList
            shape={props.shape}
            value={config.state[props.configKey]}
            path={[]}
            onChange={(path, on) => setFlag(props.configKey, path, on)}
        />
    );
}

/**
 * The editor's panel (dev builds; backquote toggles edit mode): the server cheats of
 * debug/editor.ts, and the debug renderer and HUD flags.
 */
function DevMenu() {
    return (
        <Collapsible
            class="dev-menu"
            defaultOpen
            onMouseDown={stop}
            onPointerDown={stop}
            onWheel={stop}
            onKeyDown={keepTyping}
            onKeyUp={keepTyping}
            onPointerUp={releaseFocus}
        >
            <CollapsibleTrigger class="dev-menu-title">
                Editor
                <Chevron />
            </CollapsibleTrigger>
            <CollapsiblePanel>
                <Tabs defaultValue="tools">
                    <TabsList class="dev-tabs" aria-label="Editor">
                        <For each={tabs}>
                            {(tab) => <TabsTab class="dev-tab" value={tab.value}>{tab.label}</TabsTab>}
                        </For>
                    </TabsList>
                    <TabsPanel class="dev-tab-panel" value="tools">
                        <ToolsTab />
                    </TabsPanel>
                    <TabsPanel class="dev-tab-panel" value="render">
                        <FlagsTab configKey="debugRenderer" shape={debugRendererConfig} />
                    </TabsPanel>
                    <TabsPanel class="dev-tab-panel" value="hud">
                        <FlagsTab configKey="debugHUD" shape={debugHUDConfig} />
                    </TabsPanel>
                </Tabs>
            </CollapsiblePanel>
        </Collapsible>
    );
}

/** edit mode's overlay (dev builds): its banner and the panel */
export function EditorOverlay() {
    return (
        <div id="ui-editor" style={{ display: editing() ? "block" : "none" }}>
            <div class="ui-editor-header">EDIT MODE</div>
            <DevMenu />
        </div>
    );
}
