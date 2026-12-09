import { FxEffects, WeatherNames } from "@survev/shared/defs/mapFxDefs.ts";
import { util } from "@survev/shared/utils/util.ts";
import { Button } from "@ui-sdk/solid/button";
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@ui-sdk/solid/collapsible";
import { Select, SelectContent, SelectTrigger, SelectValue } from "@ui-sdk/solid/select";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@ui-sdk/solid/tabs";
import { For } from "solid-js";
import { config } from "../../appConfig.ts";
import { debugHUDConfig, debugRendererConfig } from "../../config.ts";
import { type DebugTools, devEditor, type EditorAction, editorLoot, editorRoles } from "../../debug/editor.ts";
import { devMapFx, fxDebug } from "../../fx/fxDebug.ts";
import { editing } from "../hudLayout.ts";
import {
    camelCaseToText,
    DevPanel,
    FlagSwitches,
    Folder,
    NumberField,
    Picker,
    RangeRow,
    SwitchRow,
} from "./DevControls.tsx";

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

/** a server-side override: an on / off switch and its value */
function ValueTool(props: (typeof valueTools)[number]) {
    const tools = () => config.state.debugTools;
    return (
        <Folder title={props.title} open={props.open}>
            <SwitchRow
                label="Enabled"
                checked={tools()[props.enabled]}
                onChange={(on) => setTool(props.enabled, on)}
            />
            <RangeRow
                label={props.title}
                value={tools()[props.value]}
                min={props.min}
                max={props.max}
                step={props.step}
                onChange={(value) => setTool(props.value, value)}
            />
        </Folder>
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
                <RangeRow
                    label="Hour"
                    field={false}
                    value={fxDebug.hour}
                    min={0}
                    max={24}
                    step={0.1}
                    onChange={(hour) => fx()?.setClock(hour, 0)}
                >
                    <span class="value">{fxDebug.hour.toFixed(1)}h</span>
                </RangeRow>
            </Folder>
            <p class="stats">{fxDebug.stats}</p>
        </>
    );
}

/** the server cheats of debug/editor.ts, the debug renderer and HUD flags, the map effects */
function DevMenu() {
    return (
        <Collapsible class="panel" defaultOpen>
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
                        <FlagSwitches config={config} configKey="debugRenderer" shape={debugRendererConfig} />
                    </TabsPanel>
                    <TabsPanel value="hud">
                        <FlagSwitches config={config} configKey="debugHUD" shape={debugHUDConfig} />
                    </TabsPanel>
                    <TabsPanel value="fx">
                        <FxTab />
                    </TabsPanel>
                </Tabs>
            </CollapsiblePanel>
        </Collapsible>
    );
}

/** edit mode's overlay (dev builds, backquote): its banner and the panel */
export function EditorOverlay() {
    return (
        <div id="ui-editor" style={{ display: editing() ? "block" : "none" }}>
            <div class="ui-editor-header">EDIT MODE</div>
            <DevPanel class="dev-menu-host">
                <DevMenu />
            </DevPanel>
        </div>
    );
}
