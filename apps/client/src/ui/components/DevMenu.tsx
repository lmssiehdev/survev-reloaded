import { type JSX, Portal } from "@solidjs/web";
import { FxEffects, WeatherNames } from "@survev/shared/defs/mapFxDefs.ts";
import { util } from "@survev/shared/utils/util.ts";
import webCss from "@ui-sdk/core/web.css?inline";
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
import { Select, SelectContent, SelectTrigger, SelectValue } from "@ui-sdk/solid/select";
import { Slider, SliderControl, SliderIndicator, SliderThumb, SliderTrack } from "@ui-sdk/solid/slider";
import { Switch, SwitchThumb } from "@ui-sdk/solid/switch";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@ui-sdk/solid/tabs";
import { For, Show } from "solid-js";
import devMenuCss from "../../../css/devMenu.css?inline";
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
import { devMapFx, fxDebug } from "../../fx/fxDebug.ts";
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
    { value: "fx", label: "FX" },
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

const request = (action: EditorAction) => devEditor()?.request(action);

/** "showGraph" -> "Show Graph" */
function camelCaseToText(str: string) {
    return str.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase());
}

function Folder(props: { title: string; open?: boolean; children: JSX.Element }) {
    return (
        <Collapsible class="folder" defaultOpen={props.open ?? true}>
            <CollapsibleTrigger>{props.title}</CollapsibleTrigger>
            <CollapsiblePanel>{props.children}</CollapsiblePanel>
        </Collapsible>
    );
}

function SwitchRow(props: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
    return (
        <label class="row">
            {props.label}
            <Switch checked={props.checked} onCheckedChange={props.onChange}>
                <SwitchThumb />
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
    onChange: (value: number) => void;
}) {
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

function HourSlider(props: { value: number; onChange: (hour: number) => void }) {
    return (
        <Slider
            min={0}
            max={24}
            step={0.1}
            value={props.value}
            onValueChange={(value) => {
                if (typeof value === "number") props.onChange(value);
            }}
        >
            <SliderControl>
                <SliderTrack>
                    <SliderIndicator />
                    <SliderThumb aria-label="Hour" />
                </SliderTrack>
            </SliderControl>
        </Slider>
    );
}

/** the match's map effects (fx/mapFx.ts): which run, the weather and the time of day */
function FxTab() {
    const fx = () => devMapFx();
    return (
        <>
            <Folder title="Effects">
                <For each={FxEffects}>
                    {(key) => (
                        <SwitchRow
                            label={camelCaseToText(key)}
                            checked={fxDebug.effects.includes(key)}
                            onChange={(on) => fx()?.setEffect(key, on)}
                        />
                    )}
                </For>
            </Folder>
            <Folder title="Time & Weather">
                <div class="row">
                    Weather
                    <Select
                        items={[...WeatherNames]}
                        value={fxDebug.weather}
                        onValueChange={(value) => {
                            const name = WeatherNames.find((w) => w === value);
                            if (name) fx()?.setWeather(name);
                        }}
                    >
                        <SelectTrigger aria-label="Weather">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent />
                    </Select>
                </div>
                <SwitchRow label="Day Cycle" checked={fxDebug.cycling} onChange={(on) => fx()?.setCycling(on)} />
                <div class="row">
                    <HourSlider value={fxDebug.hour} onChange={(hour) => fx()?.setClock(hour, 0)} />
                    <span class="value">{fxDebug.hour.toFixed(1)}h</span>
                </div>
            </Folder>
            <p class="stats">{fxDebug.stats}</p>
        </>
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
            <div class="row">
                <Slider
                    min={props.min}
                    max={props.max}
                    step={props.step}
                    value={tools()[props.value]}
                    onValueChange={(value) => {
                        if (typeof value === "number") setTool(props.value, value);
                    }}
                >
                    <SliderControl>
                        <SliderTrack>
                            <SliderIndicator />
                            <SliderThumb aria-label={props.title} />
                        </SliderTrack>
                    </SliderControl>
                </Slider>
                <NumberField
                    label={props.title}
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
                                <ComboboxItemIcon>
                                    <Show when={option.icon}>
                                        <img class="icon" src={option.icon} alt="" loading="lazy" />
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
    return (
        <>
            <For each={valueTools}>{(tool) => <ValueTool {...tool} />}</For>
            <Folder title="Loot">
                <div class="row">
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
                    <Button data-variant="solid" disabled={!tools().loot} onClick={() => request("spawnLoot")}>
                        Spawn
                    </Button>
                </div>
            </Folder>
            <Folder title="Map" open={false}>
                <label class="row">
                    Seed
                    <NumberField
                        label="Map seed"
                        value={tools().mapSeed}
                        min={1}
                        max={maxSeed}
                        step={1}
                        onChange={(seed) => setTool("mapSeed", seed)}
                    />
                </label>
                <div class="row">
                    <Button data-variant="solid" onClick={() => request("loadNewMap")}>Generate</Button>
                    <Button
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
                <div class="row">
                    <Picker
                        label="Role"
                        placeholder="Search roles…"
                        options={editorRoles}
                        value={tools().role}
                        onChange={(role) => setTool("role", role)}
                    />
                    <Button data-variant="solid" onClick={() => request("promoteToRole")}>Promote</Button>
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
                <div class="row">
                    <Button onClick={() => request("toggleLayer")}>Switch Layers</Button>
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

/** the server cheats of debug/editor.ts, and the debug renderer and HUD flags */
function DevMenu() {
    return (
        <Collapsible class="dev-menu" defaultOpen>
            <CollapsibleTrigger>Editor</CollapsibleTrigger>
            <CollapsiblePanel>
                <Tabs defaultValue="tools">
                    <TabsList aria-label="Editor">
                        <For each={tabs}>{(tab) => <TabsTab value={tab.value}>{tab.label}</TabsTab>}</For>
                    </TabsList>
                    <TabsPanel value="tools">
                        <ToolsTab />
                    </TabsPanel>
                    <TabsPanel value="render">
                        <FlagsTab configKey="debugRenderer" shape={debugRendererConfig} />
                    </TabsPanel>
                    <TabsPanel value="hud">
                        <FlagsTab configKey="debugHUD" shape={debugHUDConfig} />
                    </TabsPanel>
                    <TabsPanel value="fx">
                        <FxTab />
                    </TabsPanel>
                </Tabs>
            </CollapsiblePanel>
        </Collapsible>
    );
}

/** ui-sdk's own look (web.css) and the panel's theme, kept off the game's UI by a shadow root */
const sheet = new CSSStyleSheet();
sheet.replaceSync(webCss + devMenuCss);

const isTextField = (el: EventTarget | undefined) =>
    el instanceof HTMLInputElement && el.type !== "range" && el.type !== "checkbox";

/**
 * Builds the shadow root the panel renders in. The game reads the mouse, the wheel and keys on
 * window, so presses on the panel stop at its host, keys typed into a field (loot names, seeds)
 * never reach the binds, and a pressed button, switch or slider gives focus back to the game,
 * or Space, Enter or the arrows would press it again while you play.
 */
function shadowHost() {
    const host = document.createElement("div");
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
    return { host, mount };
}

/** edit mode's overlay (dev builds, backquote): its banner and the panel */
export function EditorOverlay() {
    const { host, mount } = shadowHost();
    return (
        <div id="ui-editor" style={{ display: editing() ? "block" : "none" }}>
            <div class="ui-editor-header">EDIT MODE</div>
            {host}
            <Portal mount={mount}>
                <DevMenu />
            </Portal>
        </div>
    );
}
