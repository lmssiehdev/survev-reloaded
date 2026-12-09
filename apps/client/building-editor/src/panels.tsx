import { render } from "@solidjs/web";
import { Button } from "@ui-sdk/solid/button";
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@ui-sdk/solid/collapsible";
import { Select, SelectContent, SelectTrigger, SelectValue } from "@ui-sdk/solid/select";
import { createStore } from "solid-js";
import { debugRendererConfig } from "../../src/config.ts";
import {
    DevPanel,
    FlagSwitches,
    Folder,
    NumberField,
    Picker,
    RangeRow,
    SwitchRow,
} from "../../src/ui/components/DevControls.tsx";
import { editorMaps, editorObjects, type EditorUi, MAX_ZOOM, MIN_ZOOM, ZOOM_STEP } from "./editorUi.ts";

function EditorPanel(props: { ui: EditorUi }) {
    const ui = props.ui;
    const params = () => ui.config.state.buildingEditor;
    const extent = ui.mapExtent();
    const cursor = () => ui.cursorPos();
    return (
        <Collapsible class="panel" defaultOpen>
            <CollapsibleTrigger>Editor</CollapsibleTrigger>
            <CollapsiblePanel>
                <Folder title="Camera">
                    <div class="row">Zoom</div>
                    <RangeRow
                        label="Zoom"
                        value={params().zoom}
                        min={MIN_ZOOM}
                        max={MAX_ZOOM}
                        step={ZOOM_STEP}
                        onChange={(zoom) => ui.set({ zoom })}
                    />
                    <label class="row">
                        X
                        <NumberField
                            label="Camera X"
                            value={params().pos.x}
                            min={-extent.x}
                            max={extent.x}
                            step={0.1}
                            onChange={(x) => ui.setPos({ ...params().pos, x })}
                        />
                    </label>
                    <label class="row">
                        Y
                        <NumberField
                            label="Camera Y"
                            value={params().pos.y}
                            min={-extent.y}
                            max={extent.y}
                            step={0.1}
                            onChange={(y) => ui.setPos({ ...params().pos, y })}
                        />
                    </label>
                    <p class="stats">cursor {cursor().x.toFixed(1)}, {cursor().y.toFixed(1)}</p>
                </Folder>
                <Folder title="Object">
                    <div class="row">
                        <Picker
                            label="Object"
                            placeholder="Search objects…"
                            options={editorObjects}
                            value={params().object}
                            onChange={(object) => ui.spawn({ object })}
                        />
                        <Button data-variant="solid" onClick={() => ui.spawn({})}>Spawn</Button>
                    </div>
                    <div class="row">Orientation</div>
                    <RangeRow
                        label="Orientation"
                        value={params().ori}
                        min={0}
                        max={3}
                        step={1}
                        onChange={(ori) => ui.spawn({ ori })}
                    />
                    <div class="row">
                        Map
                        <Select
                            items={editorMaps}
                            value={params().map}
                            onValueChange={(value) => {
                                const map = editorMaps.find((key) => key === value);
                                if (map) ui.setMap(map);
                            }}
                        >
                            <SelectTrigger aria-label="Map">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent />
                        </Select>
                    </div>
                    <div class="row">
                        <Button onClick={() => ui.toggleLayer()}>Switch Layers</Button>
                    </div>
                </Folder>
                <Folder title="Render">
                    <SwitchRow
                        label="Hide Ceilings"
                        checked={params().hideCeilings}
                        onChange={(hideCeilings) => ui.set({ hideCeilings })}
                    />
                    <SwitchRow
                        label="Show Grid"
                        checked={params().showGrid}
                        onChange={(showGrid) => ui.set({ showGrid })}
                    />
                    <FlagSwitches
                        config={ui.config}
                        configKey="debugRenderer"
                        shape={debugRendererConfig}
                        labels={{ enabled: "All debug lines" }}
                    />
                </Folder>
            </CollapsiblePanel>
        </Collapsible>
    );
}

function ScreenshotPanel(props: { ui: EditorUi }) {
    const [options, setOptions] = createStore({ transparent: false, ceilings: false, resolution: 1, margins: 8 });
    return (
        <Collapsible class="panel" defaultOpen>
            <CollapsibleTrigger>Screenshot</CollapsibleTrigger>
            <CollapsiblePanel>
                <SwitchRow
                    label="Transparent"
                    checked={options.transparent}
                    onChange={(on) => setOptions((o) => void (o.transparent = on))}
                />
                <SwitchRow
                    label="Show Ceilings"
                    checked={options.ceilings}
                    onChange={(on) => setOptions((o) => void (o.ceilings = on))}
                />
                <div class="row">Resolution</div>
                <RangeRow
                    label="Resolution"
                    value={options.resolution}
                    min={0.1}
                    max={5}
                    step={0.1}
                    onChange={(value) => setOptions((o) => void (o.resolution = value))}
                />
                <div class="row">Margins</div>
                <RangeRow
                    label="Margins"
                    value={options.margins}
                    min={0}
                    max={32}
                    step={1}
                    onChange={(value) => setOptions((o) => void (o.margins = value))}
                />
                <div class="row">
                    <Button data-variant="solid" onClick={() => props.ui.takeScreenshot({ ...options })}>
                        Take Screenshot
                    </Button>
                </div>
            </CollapsiblePanel>
        </Collapsible>
    );
}

/** the building editor's panels: the editor on the left, the screenshot on the right */
export function mountPanels(ui: EditorUi, root: HTMLElement) {
    render(
        () => (
            <>
                <DevPanel class="editor-panel-host">
                    <EditorPanel ui={ui} />
                </DevPanel>
                <DevPanel class="screenshot-panel-host">
                    <ScreenshotPanel ui={ui} />
                </DevPanel>
            </>
        ),
        root,
    );
}
