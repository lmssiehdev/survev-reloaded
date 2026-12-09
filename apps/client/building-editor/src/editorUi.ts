import { type MapDefKey, MapDefs } from "@survev/shared/defs/mapDefs.ts";
import { MapObjectDefs } from "@survev/shared/defs/register.ts";
import { collider } from "@survev/shared/utils/collider.ts";
import { mapHelpers } from "@survev/shared/utils/mapHelpers.ts";
import { math } from "@survev/shared/utils/math.ts";
import { v2, type Vec2 } from "@survev/shared/utils/v2.ts";
import * as PIXI from "pixi.js-legacy";
import { createSignal } from "solid-js";
import type { BuildingEditorConfig, ConfigManager } from "../../src/config.ts";
import { type InputHandler, Key, MouseWheel } from "../../src/input.ts";
import type { PickerOption } from "../../src/ui/components/DevControls.tsx";
import type { EditorDisplay } from "./editorDisplay.ts";

type Params = typeof BuildingEditorConfig;

export const MIN_ZOOM = 0.3;
export const MAX_ZOOM = 10;
export const ZOOM_STEP = 0.2;

/** loot spawners can't render and walls are too many to list */
export const editorObjects: PickerOption[] = MapObjectDefs.getAllTypes()
    .filter((type) => {
        const def = MapObjectDefs.typeToDef(type);
        return def.type !== "loot_spawner" && !(def.type === "obstacle" && def.isWall);
    })
    .map((type) => ({ value: type, label: type, icon: "" }));

const isMapKey = (key: string): key is MapDefKey => key in MapDefs;
export const editorMaps = Object.keys(MapDefs).filter(isMapKey);

export interface ScreenshotOptions {
    transparent: boolean;
    ceilings: boolean;
    resolution: number;
    margins: number;
}

/**
 * The building editor's actions; its panels are panels.tsx, its settings the `buildingEditor`
 * config. Dragging on the canvas moves the camera.
 */
export class EditorUi {
    /** the building position under the mouse, for the panel */
    readonly cursorPos: () => Vec2;
    private readonly setCursorPos: (pos: Vec2) => void;

    constructor(
        public config: ConfigManager,
        public display: EditorDisplay,
    ) {
        [this.cursorPos, this.setCursorPos] = createSignal(v2.create(0, 0));

        const canvas = this.display.pixi.view as HTMLCanvasElement;
        canvas.addEventListener("mousemove", (e: MouseEvent) => {
            if (e.buttons === 1) {
                canvas.style.cursor = "grabbing";
                const delta = v2.div(v2.create(e.movementX, -e.movementY), this.display.camera.m_z());
                const pos = v2.sub(this.display.activePlayer.m_pos, delta);
                pos.x = Math.round(pos.x * 10) / 10;
                pos.y = Math.round(pos.y * 10) / 10;
                this.display.setPlayerPos(pos);
                this.set({ pos: this.display.toBuildingPos(pos) });
            } else {
                canvas.style.cursor = "crosshair";
            }
            this.setCursorPos(
                this.display.toBuildingPos(this.display.camera.m_screenToPoint(v2.create(e.clientX, e.clientY))),
            );
        });
    }

    get params(): Params {
        return this.config.get("buildingEditor")!;
    }

    set(patch: Partial<Params>) {
        this.config.set("buildingEditor", { ...this.params, ...patch });
    }

    /** half the map, the camera's range */
    mapExtent() {
        return v2.create(this.display.map.width / 2, this.display.map.height / 2);
    }

    setPos(pos: Vec2) {
        this.set({ pos });
        this.display.setPlayerPos(this.display.toWorldPos(pos));
    }

    setMap(map: MapDefKey) {
        this.set({ map });
        this.display.resetObj();
    }

    toggleLayer() {
        const layer = this.params.layer === 0 ? 1 : 0;
        this.set({ layer });
        this.display.activePlayer.layer = layer;
        this.display.updatePlayer();
    }

    /** shows `object` at orientation `ori` */
    spawn(patch: Partial<Pick<Params, "object" | "ori">>) {
        this.set(patch);
        this.display.resetObj();
    }

    m_update(input: InputHandler) {
        let zoom = this.params.zoom;
        if (input.keyPressed(Key.Plus) || input.mouseWheelState === MouseWheel.Down) zoom -= ZOOM_STEP;
        if (input.keyPressed(Key.Minus) || input.mouseWheelState === MouseWheel.Up) zoom += ZOOM_STEP;
        zoom = math.clamp(zoom, MIN_ZOOM, MAX_ZOOM);
        if (zoom !== this.params.zoom) this.set({ zoom });
    }

    /** opens a PNG of the building in a new tab */
    takeScreenshot(options: ScreenshotOptions) {
        const display = this.display;
        // reset the zoom to the target resolution, then set it back at the end...
        const zoom = this.params.zoom;
        this.set({ zoom: options.resolution });
        display.camera.m_targetZoom = options.resolution;
        display.camera.m_zoom = options.resolution;

        // hide ceilings
        const buildings = display.map.m_buildingPool.m_getPool();
        for (let i = 0; i < buildings.length; i++) {
            buildings[i].ceiling.visionTicker = options.ceilings ? 0 : 1;
            buildings[i].ceiling.fadeAlpha = options.ceilings ? 99 : 0;
        }
        // since we change the camera zoom and ceilings, we need to run an update
        // so everything is positioned correctly and building ceilings get hidden
        display.update(0.01);

        // get the building bounds to use for the screenshot width and height
        const bounds = collider.toAabb(
            collider.transform(
                mapHelpers.getBoundingCollider(this.params.object),
                v2.create(0, 0),
                math.oriToRad(this.params.ori),
                1,
            ),
        );

        // expand the bounds by the margins, for some buildings some sprites can go outside the bounding collider
        // so just let the user deal with it by expanding the screenshot themselves :)
        const margins = v2.create(options.margins, options.margins);
        v2.set(bounds.min, v2.sub(bounds.min, margins));
        v2.set(bounds.max, v2.add(bounds.max, margins));

        const width = display.camera.m_scaleToScreen(bounds.max.x - bounds.min.x);
        const height = display.camera.m_scaleToScreen(bounds.max.y - bounds.min.y);
        const { x, y } = display.camera.m_pointToScreen(display.toWorldPos(bounds.min));
        const rect = new PIXI.Rectangle(x, y - height, width, height);

        const pixi = display.pixi;
        const background = new PIXI.Graphics();
        pixi.stage.addChildAt(background, 0);

        if (options.transparent) {
            display.renderer.ground.alpha = 0;
            display.map.display.ground.alpha = 0;
        } else {
            background.alpha = 1;
            display.map.display.ground.alpha = display.renderer.layer === 0 ? 1 : 0;

            // ... manually draw a background, this can be removed in pixi v8 because v8 renderer.extract has a clearColor param
            const colors = display.map.getMapDef().biome.colors;
            const undergroundColor = display.renderer.layer === 1 ? colors.underground : colors.grass;
            background.clear();
            background.beginFill(undergroundColor);
            background.drawRect(rect.x, rect.y, rect.width, rect.height);
            background.endFill();
        }

        const canvas = pixi.renderer.extract.canvas(pixi.stage, rect);
        canvas.toBlob?.((blob) => {
            if (blob) window.open(URL.createObjectURL(blob));
        });

        background.destroy();

        // reset stuff
        this.set({ zoom });
        display.camera.m_targetZoom = zoom;
        display.camera.m_zoom = zoom;
        display.map.display.ground.alpha = 1;
    }
}
