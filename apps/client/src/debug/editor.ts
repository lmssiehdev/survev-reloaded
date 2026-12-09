import { RoleDefs } from "@survev/shared/defs/gameObjects/roleDefs.ts";
import { GameObjectDefs } from "@survev/shared/defs/register.ts";
import { EditMsg } from "@survev/shared/net/editMsg.ts";
import { math } from "@survev/shared/utils/math.ts";
import type { ConfigManager, debugToolsConfig } from "../config.ts";
import { helpers } from "../helpers.ts";
import { type InputHandler, Key } from "../input.ts";
import { controller } from "../ui/controller.ts";

export type DebugTools = typeof debugToolsConfig;

/** an entry of the dev menu's loot and role pickers */
export interface EditorOption {
    value: string;
    label: string;
    icon: string;
}

function lootIcon(type: string) {
    const def = GameObjectDefs.typeToDef(type);
    return "lootImg" in def ? `img/loot/${def.lootImg.sprite.slice(0, -4)}.svg` : "";
}

/** everything with a loot sprite can be spawned */
export const editorLoot: EditorOption[] = GameObjectDefs.getAllTypes()
    .filter((type) => "lootImg" in GameObjectDefs.typeToDef(type))
    .map((type) => {
        const def = GameObjectDefs.typeToDef(type);
        return { value: type, label: ("name" in def && def.name) || type, icon: lootIcon(type) };
    });

const lootTypes = new Set(editorLoot.map((loot) => loot.value));

/** the kill leader is picked by the server */
export const editorRoles: EditorOption[] = [
    { value: "", label: "None", icon: "" },
    ...Object.entries(RoleDefs)
        .filter(([type]) => type !== "kill_leader")
        .map(([type, def]) => {
            const perk = def.perks?.[0];
            const perkIcon = typeof perk === "string" ? helpers.getSvgFromGameType(perk) : "";
            return { value: type, label: type, icon: def.guiImg ?? perkIcon };
        }),
];

/** one-shot requests, sent with the next EditMsg */
interface EditorActions {
    loadNewMap: boolean;
    spawnLoot: boolean;
    promoteToRole: boolean;
    toggleLayer: boolean;
}

export type EditorAction = keyof EditorActions;

const noActions = (): EditorActions => ({
    loadNewMap: false,
    spawnLoot: false,
    promoteToRole: false,
    toggleLayer: false,
});

/**
 * Dev-only cheats (zoom, speed, noclip, loot, map seeds...) sent to the server as an EditMsg.
 * The settings live in the `debugTools` config; the menu is components/DevMenu.tsx.
 */
export class Editor {
    sendMsg = false;
    actions = noActions();

    constructor(readonly config: ConfigManager) {
        // a role is picked for this session only
        this.config.set("debugTools", { ...this.tools, role: "" });
        this.sendMsg = this.enabled;
        setDevEditor(this);
    }

    get tools(): DebugTools {
        return this.config.get("debugTools")!;
    }

    /** edit mode; the views follow config.state (ui/hudLayout.ts `editing`) */
    get enabled() {
        return this.tools.enabled;
    }

    /** changes a setting and sends it to the server */
    setTool<K extends keyof DebugTools>(key: K, value: DebugTools[K]) {
        this.config.set("debugTools", { ...this.tools, [key]: value });
        this.sendMsg = true;
    }

    /** asks the server for a one-shot action with the next message */
    request(action: EditorAction) {
        this.actions[action] = true;
        this.sendMsg = true;
    }

    /** the server picked a map: show its seed without asking for another */
    onMapLoad(seed: number) {
        this.config.set("debugTools", { ...this.tools, mapSeed: seed });
    }

    setEnabled(enabled: boolean) {
        this.config.set("debugTools", { ...this.tools, enabled });
        if (enabled) this.sendMsg = true;
    }

    m_update(input: InputHandler) {
        let zoom = this.tools.zoom;
        if (input.keyPressed(Key.Plus)) zoom -= 8;
        if (input.keyPressed(Key.Minus)) zoom += 8;
        zoom = math.clamp(zoom, 1, 255);
        if (zoom !== this.tools.zoom) this.setTool("zoom", zoom);
    }

    getMsg() {
        const tools = this.tools;
        const msg = new EditMsg();
        msg.zoomEnabled = tools.zoomEnabled;
        msg.zoom = tools.zoom;

        msg.speedEnabled = tools.speedEnabled;
        msg.speed = tools.speed;

        msg.gameSpeedEnabled = tools.gameSpeedEnabled;
        msg.gameSpeed = tools.gameSpeed;

        msg.loadNewMap = this.actions.loadNewMap;
        msg.newMapSeed = tools.mapSeed;

        if (lootTypes.has(tools.loot)) {
            msg.spawnLootType = this.actions.spawnLoot ? tools.loot : "";
        }
        msg.promoteToRole = this.actions.promoteToRole;
        msg.promoteToRoleType = tools.role;

        msg.toggleLayer = this.actions.toggleLayer;

        msg.noClip = tools.noClip;
        msg.teleportToPings = tools.teleportToPings;
        msg.godMode = tools.godMode;
        msg.moveObjs = tools.moveObjs;
        msg.preventGameStart = tools.preventGameStart;

        return msg;
    }

    postSerialization() {
        this.actions = noActions();
        this.sendMsg = false;
    }
}

/** the current game's editor, for the dev menu's event handlers */
export const [devEditor, setDevEditor] = controller<Editor>();
