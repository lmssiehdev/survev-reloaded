import type { EmoteDef } from "@survev/shared/defs/gameObjects/emoteDefs.ts";
import { GameObjectDefs } from "@survev/shared/defs/register.ts";
import { GameConfig } from "@survev/shared/gameConfig.ts";
import { MotionHistory } from "@survev/shared/net/motion.ts";
import * as net from "@survev/shared/net/net.ts";
import { ObjectType } from "@survev/shared/net/objectSerializeFns.ts";
import { SpectateAction } from "@survev/shared/net/spectateMsg.ts";
import type { Emote } from "@survev/shared/net/updateMsg.ts";
import type { GameWsDisconnectReason } from "@survev/shared/types/api.ts";
import { coldet } from "@survev/shared/utils/coldet.ts";
import { util } from "@survev/shared/utils/util.ts";
import { v2 } from "@survev/shared/utils/v2.ts";

import { ClientVisibility } from "./clientVisibility.ts";
import type { Game, JoinTokenData, SpectateTokenData } from "./game.ts";
import type { Player } from "./objects/player.ts";
import type { ClientSocket } from "./socket.ts";

function readPacket(stream: net.BitStream, msg: net.AbstractMsg, game: Game, socket: ClientSocket<Client>) {
    try {
        msg.deserialize(stream);
        return true;
    } catch (err) {
        game.logger.error("ws.deserialize_failed", {
            err,
            buffer: [...new Uint8Array(stream.buffer.slice(0, 255))],
        });
        socket.close("invalid_packet");
        return false;
    }
}

// Bind each decoder to its handler once. Gameplay errors must escape the packet parser.
function route<T extends net.AbstractMsg>(create: (client: Client) => T, handle: (client: Client, msg: T) => void) {
    return (client: Client, stream: net.BitStream) => {
        const msg = create(client);
        if (readPacket(stream, msg, client.game, client.socket)) handle(client, msg);
    };
}

const packetHandlers: Partial<Record<number, (client: Client, stream: net.BitStream) => void>> = {
    [net.MsgType.Input]: route(c => c.inputMsg, (c, msg) => {
        c.visibility.setPortrait(msg.portrait);
        c.ack = msg.seq;
        c.player?.handleInput(msg);
    }),
    [net.MsgType.Spectate]: route(() => new net.SpectateMsg(), (c, msg) => c.handleSpectateMsg(msg)),
    [net.MsgType.Emote]: route(() => new net.EmoteMsg(), (c, msg) => c.player?.emoteFromMsg(msg)),
    [net.MsgType.DropItem]: route(() => new net.DropItemMsg(), (c, msg) => c.player?.dropItem(msg)),
    [net.MsgType.PerkModeRoleSelect]: route(
        () => new net.PerkModeRoleSelectMsg(),
        (c, msg) => c.player?.roleSelect(msg.role),
    ),
    [net.MsgType.Edit]: route(() => new net.EditMsg(), (c, msg) => c.player?.processEditMsg(msg)),
};

export class ClientBarn {
    clients: Client[] = [];

    /**
     * All msgs created this tick that will be sent to all players
     * cached in a single stream
     */
    msgsToSend = new net.MsgStream(new ArrayBuffer(4096));

    game: Game;
    constructor(game: Game) {
        this.game = game;
    }

    update(dt: number) {
        for (let i = 0; i < this.clients.length; i++) {
            this.clients[i].update(dt);
        }
    }

    sendMsgs() {
        // hand each client's view the dirty objects it covers, before any update is built
        this.game.grid.interest.routeDirty(this.game.objectRegister.dirtyIds);

        for (let i = 0; i < this.clients.length; i++) {
            const client = this.clients[i];
            if (client.socket.closed()) continue;
            client.sendMsgs();
        }

        // ObjectRegister.flush frees the ids of this tick's deleted objects right after this sync,
        // and a freed id can be reused by a new object; drop them from every visibility bitset first
        const deletedObjs = this.game.objectRegister.deletedObjs;
        /* STRIP_FROM_PROD_SERVER:START */
        this.game.objectRegister.visibilityPurgedCount = deletedObjs.length;
        /* STRIP_FROM_PROD_SERVER:END */
        if (deletedObjs.length === 0) return;
        for (let i = 0; i < this.clients.length; i++) {
            this.clients[i].visibility.forgetDeletedObjs(deletedObjs);
        }
    }

    flush() {
        this.msgsToSend.stream.index = 0;
    }

    private addClientWithPlayer(socket: ClientSocket<Client>, joinData: JoinTokenData, joinMsg: net.JoinMsg) {
        if (this.game.options.rateLimitsEnabled) {
            const ip = socket.ip();
            let matches = 0;
            for (const client of this.clients) {
                if (
                    client.ip === ip || client.findGameIp === joinData.findGameIp
                    || (joinData.userId !== null && client.userId === joinData.userId)
                ) {
                    if (++matches === 5) {
                        socket.close("rate_limited");
                        return;
                    }
                }
            }
        }

        const client = new Client(this.game, socket, joinData.userId, joinData.findGameIp, joinMsg.compactUpdates);
        this.clients.push(client);

        client.player = this.game.playerBarn.addPlayer(client, joinMsg, joinData);
    }

    private addSpectatorClient(socket: ClientSocket<Client>, specData: SpectateTokenData, compact: boolean) {
        const player = this.game.objectRegister.getById(specData.playerId);

        if (!player || player.__type !== ObjectType.Player || player.dead) {
            socket.close("player_not_found");
            return;
        }

        const client = new Client(this.game, socket, null, "", compact);
        this.clients.push(client);

        client.specAnon = specData.specAnon;
        client.noSpecCooldown = specData.noSpecCooldown;
        client.spectating = player;
    }

    handleMsg(buff: ArrayBuffer, socket: ClientSocket<Client>, client = socket.getUserData()) {
        if (!buff.byteLength) return;
        const stream = new net.BitStream(buff);
        const type = stream.readUint8();
        if (type === net.MsgType.Join) {
            const msg = new net.JoinMsg();
            if (!readPacket(stream, msg, this.game, socket)) return;
            if (msg.protocol !== GameConfig.protocolVersion) {
                this.game.logger.warn("ws.packet_error", { error: "invalid_protocol" });
                socket.close("invalid_protocol");
            } else if (!client) {
                this.join(socket, msg);
            }
            return;
        }

        const handle = packetHandlers[type];
        if (!handle || (type === net.MsgType.Edit && !this.game.options.debug.allowEditMsg)) return;
        if (!client) {
            this.game.logger.warn("ws.no_client_no_join");
            socket.close("invalid_packet");
            return;
        }
        if (!socket.closed()) handle(client, stream);
    }

    private join(socket: ClientSocket<Client>, msg: net.JoinMsg) {
        const token = this.game.joinTokens.get(msg.joinToken);
        if (!token || token.expiresAt < Date.now()) {
            this.game.logger.info("ws.join_token_invalid");
            socket.close("invalid_token");
            this.game.joinTokens.delete(msg.joinToken);
            return;
        }

        if (token.type === "join") {
            this.addClientWithPlayer(socket, token.data, msg);
            this.game.joinTokens.delete(msg.joinToken);
        } else {
            this.addSpectatorClient(socket, token.data, msg.compactUpdates);
        }
    }

    handleSocketClose(socket: ClientSocket<Client>) {
        const client = socket.getUserData();
        if (!client) return;
        client.spectating = undefined;
        client.disconnected = true;
        util.removeFrom(this.clients, client);
        client.visibility.dispose();

        if (!client.player) return;
        const player = client.player;
        this.game.logger.info("player.leave", {
            playerId: player.__id,
            durationMs: Date.now() - player.joinedAt,
            dead: player.dead,
            kills: player.kills,
        });

        // reset direction and movement
        player.dirNew = v2.create(1, 0);
        player.moveLeft = false;
        player.moveRight = false;
        player.moveUp = false;
        player.moveDown = false;
        player.shootHold = false;
        player.touchMoveActive = false;

        player.setPartDirty();
        if (player.group) {
            player.group.checkPlayers();
            player.group.statusDirty = true;
        }
        player.questManager.flushProgress();

        if (player.canDespawn()) {
            player.game.playerBarn.removePlayer(player);
        }
    }

    broadcastMsg(type: net.MsgType, msg: net.Msg) {
        this.msgsToSend.serializeMsg(type, msg);
    }
}

// Even setting an empty array's length to zero can be costly on a per-client hot path.
function clearList(items: unknown[]) {
    if (items.length !== 0) items.length = 0;
}

export class Client {
    game: Game;
    socket: ClientSocket<Client>;

    disconnected = false;

    userId: string | null = null;
    ip: string;
    // see comment on apps/api/src/db/schema.ts
    // about logging find_game IP's
    findGameIp: string;

    lastPlayerId = 0;
    player?: Player = undefined;

    /** true when player starts spectating new player, only stays true for that given tick */
    startedSpectating: boolean = false;

    private _spectating?: Player;

    get spectating(): Player | undefined {
        return this._spectating;
    }

    set spectating(player: Player | undefined) {
        if (player && player === this.player) {
            throw new Error(
                `Player ${player.name} tried spectate themselves (how tf did this happen?)`,
            );
        }
        if (this._spectating === player) return;

        if (this._spectating) {
            this._spectating.spectators.delete(this);
            this._spectating.recalculateSpectatorCount();
        }
        if (player) {
            player.spectators.add(this);
            player.recalculateSpectatorCount();
        }

        this._spectating = player;
        this.startedSpectating = true;
    }

    private _specCooldown = 0;
    private _specAction = SpectateAction.None;
    specAnon = false;
    noSpecCooldown = false;

    spectateNewPlayerTicker = 0;

    private _firstUpdate = true;
    readonly visibility: ClientVisibility;

    msgStream = new net.MsgStream(new ArrayBuffer(65536));
    private readonly updateMsg: net.UpdateMsg;
    msgsToSend: Array<{ type: number; msg: net.Msg }> = [];

    // Input is consumed synchronously. Never retain it beyond the current packet.
    readonly inputMsg = new net.InputMsg();
    ack = 0;

    constructor(
        game: Game,
        socket: ClientSocket<Client>,
        userId: string | null,
        findGameIp: string,
        compact = false,
    ) {
        this.updateMsg = new net.UpdateMsg(compact ? new MotionHistory() : undefined);
        this.userId = userId;
        this.ip = socket.ip();
        this.findGameIp = findGameIp;
        this.game = game;
        this.visibility = new ClientVisibility(game);
        socket.setUserData(this);
        this.socket = socket as ClientSocket<Client>;
    }

    sendMsg(type: net.MsgType, msg: net.AbstractMsg): void {
        this.msgsToSend.push({ type, msg });
    }

    sendInstantMsg(type: net.MsgType, msg: net.AbstractMsg, bytes = 128): void {
        const stream = new net.MsgStream(new ArrayBuffer(bytes));
        stream.serializeMsg(type, msg);
        this.sendData(stream.getBuffer());
    }

    sendData(buffer: Uint8Array<ArrayBuffer>): void {
        this.socket.send(buffer);
    }

    disconnect(reason?: GameWsDisconnectReason) {
        this.socket.close(reason);
    }

    update(dt: number) {
        if (this.spectating) {
            let newPlayerToSpectate: Player | undefined = undefined;

            // switch to a new spectator after 2 seconds if the player we are spectating has died
            // but don't do it if we are spectating a teammate and our entire team has died
            // since we need to show the "team eliminated" screen in the client, and switching will hide it
            const ourTeam = this.player?.team || this.player?.group;
            const spectatingTeam = this.spectating.team || this.spectating.group;
            const noAutoSwitch = ourTeam && spectatingTeam && ourTeam.id === spectatingTeam.id
                && ourTeam.allDeadOrDisconnected;

            if (this.spectating.dead && !noAutoSwitch && !this.game.over) {
                this.spectateNewPlayerTicker += dt;
                if (this.spectateNewPlayerTicker > 2) {
                    newPlayerToSpectate = this.getNewPlayerToSpectate();
                    this.spectateNewPlayerTicker = 0;
                }
            } else {
                this.spectateNewPlayerTicker = 0;
            }

            // spectate prev/next keybind logic
            this._specCooldown -= dt;
            if (this._specCooldown <= 0 && this._specAction !== SpectateAction.None) {
                const nextOrPrev = this._specAction === SpectateAction.Next ? +1 : -1;
                const spectatablePlayers = this.getSpectablePlayers(true);

                newPlayerToSpectate = util.wrappedArrayIndex(
                    spectatablePlayers,
                    spectatablePlayers.indexOf(this.spectating!) + nextOrPrev,
                );

                // when spectating teammates we can have a lower cooldown
                // since it cant be abused to know players positions
                this._specCooldown = this.getSpectateCooldown();
                this._specAction = SpectateAction.None;
            }

            if (newPlayerToSpectate) {
                this.spectating = newPlayerToSpectate;
            }
        }

        const targetZoom = this.spectating?.zoom ?? this.player?.zoom ?? 1;

        this.visibility.update(dt, targetZoom);
    }

    sendMsgs(): void {
        const msgStream = this.msgStream;
        const game = this.game;
        const playerBarn = game.playerBarn;
        msgStream.stream.index = 0;

        const player = this.spectating ?? this.player;
        if (!player) return;

        if (this._firstUpdate) {
            const joinedMsg = new net.JoinedMsg();
            joinedMsg.playerId = this.player?.__id ?? 0;
            joinedMsg.started = game.started;
            joinedMsg.teamMode = game.teamMode;
            joinedMsg.fx = game.currentFx();
            if (this.player) {
                joinedMsg.emotes = this.player.loadout.emotes;
            }
            msgStream.serializeMsg(net.MsgType.Joined, joinedMsg);

            const mapStream = game.map.mapStream.stream;

            msgStream.stream.writeBytes(mapStream, 0, mapStream.byteIndex);
        }

        if (playerBarn.aliveCountDirty || this._firstUpdate) {
            const aliveMsg = new net.AliveCountsMsg();
            this.game.modeManager.updateAliveCounts(aliveMsg.teamAliveCounts);
            msgStream.serializeMsg(net.MsgType.AliveCounts, aliveMsg);
        }

        const updateMsg = this.beginUpdate();
        const radius = this.visibility.collect(player, updateMsg);
        this.collectPlayerStatus(player, updateMsg);
        this.collectEvents(player, updateMsg, radius);
        msgStream.serializeMsg(updateMsg.motion ? net.MsgType.CompactUpdate : net.MsgType.Update, updateMsg);

        for (let i = 0; i < this.msgsToSend.length; i++) {
            const msg = this.msgsToSend[i];
            msgStream.serializeMsg(msg.type, msg.msg);
        }

        clearList(this.msgsToSend);

        const globalMsgStream = this.game.clientBarn.msgsToSend.stream;
        if (globalMsgStream.byteIndex > 0) {
            msgStream.stream.writeBytes(globalMsgStream, 0, globalMsgStream.byteIndex);
        }

        this.sendData(msgStream.getBuffer());
        this._firstUpdate = false;
    }

    private beginUpdate() {
        const game = this.game;
        const playerBarn = game.playerBarn;
        // Reuse the outgoing lists. playerInfos and deletedPlayerIds are borrowed
        // from PlayerBarn in collectPlayerStatus, never cleared by an individual client.
        const updateMsg = this.updateMsg;
        clearList(updateMsg.delObjIds);
        clearList(updateMsg.fullObjects);
        clearList(updateMsg.partObjects);
        clearList(updateMsg.emotes);
        clearList(updateMsg.bullets);
        clearList(updateMsg.explosions);
        clearList(updateMsg.planes);
        clearList(updateMsg.airstrikeZones);
        clearList(updateMsg.mapIndicators);
        updateMsg.ack = this.ack;
        updateMsg.gasDirty = game.gas.dirty || this._firstUpdate;
        updateMsg.gasData = game.gas;
        updateMsg.gasTDirty = game.gas.timeDirty || this._firstUpdate;
        updateMsg.gasT = game.gas.gasT;

        updateMsg.killLeaderDirty = playerBarn.killLeaderDirty || this._firstUpdate;
        if (updateMsg.killLeaderDirty) {
            updateMsg.killLeaderId = playerBarn.killLeader?.__id ?? 0;
            updateMsg.killLeaderKills = playerBarn.killLeader?.kills ?? 0;
        }

        return updateMsg;
    }

    private collectPlayerStatus(player: Player, updateMsg: net.UpdateMsg) {
        const playerBarn = this.game.playerBarn;
        updateMsg.activePlayerId = player.__id;
        if (this.startedSpectating) {
            updateMsg.activePlayerIdDirty = true;

            // build the active player data object manually
            // To avoid setting the spectating player fields to dirty
            updateMsg.activePlayerData = {
                healthDirty: true,
                health: player.health,
                boostDirty: true,
                boost: player.boost,
                zoomDirty: true,
                zoom: player.zoom,
                actionDirty: true,
                action: player.action,
                inventoryDirty: true,
                inventory: player.inventory,
                scope: player.scope,
                weapsDirty: true,
                curWeapIdx: player.curWeapIdx,
                weapons: player.weapons,
                spectatorCountDirty: true,
                spectatorCount: player.spectatorCount,
            };
            this.startedSpectating = false;
        } else {
            updateMsg.activePlayerIdDirty = player.__id !== this.lastPlayerId;
            updateMsg.activePlayerData = player;
        }
        this.lastPlayerId = player.__id;

        updateMsg.playerInfos = this._firstUpdate
            ? playerBarn.players
            : playerBarn.newPlayers;

        updateMsg.deletedPlayerIds = playerBarn.deletedPlayers;

        updateMsg.playerStatusDirty = playerBarn.playerStatusTicker > playerBarn.playerStatusRate
            || (!!player.group && updateMsg.activePlayerIdDirty);
        if (updateMsg.playerStatusDirty) {
            updateMsg.playerStatus = player.getPlayerStatus();
        }

        const group = player.group;
        updateMsg.groupStatusDirty = !!group && (group.statusDirty || updateMsg.activePlayerIdDirty);
        // GroupStatus only reads health and disconnected. Borrow the roster until serialization.
        if (group && updateMsg.groupStatusDirty) updateMsg.groupStatus = group.players;
    }

    private shouldSendEmote(player: Player, emote: Emote) {
        const emotePlayer = this.game.objectRegister.getById(emote.playerId) as
            | Player
            | undefined;

        const emoteDef = GameObjectDefs.typeToDef(emote.type);

        if (emotePlayer) {
            if (!emote.isPing && !this.visibility.sees(emotePlayer.__id)) {
                return false;
            }

            // regular emotes: always send if visible
            if (!emote.isPing && !(emoteDef as EmoteDef).teamOnly) {
                return true;
            }

            // part of the same group
            if (emotePlayer.groupId === player.groupId) {
                return true;
            }

            // part of the same team
            if (emotePlayer.teamId === player.teamId && !emote.isPing) {
                return true;
            }

            // faction team leader
            if (
                (emotePlayer.role === "leader"
                    || emotePlayer.role === "captain"
                    || emotePlayer.role === "last_man")
                && emotePlayer.teamId === player.teamId
            ) {
                return true;
            }
        }

        // always send map events pings
        if (emote.isPing && emoteDef.type === "ping" && emoteDef.mapEvent) {
            return true;
        }

        return false;
    }

    private collectEvents(player: Player, updateMsg: net.UpdateMsg, radius: number) {
        const game = this.game;
        const playerBarn = game.playerBarn;
        const rect = this.visibility.bounds;
        for (let i = 0; i < playerBarn.emotes.length; i++) {
            const emote = playerBarn.emotes[i];
            if (this.shouldSendEmote(player, emote)) {
                updateMsg.emotes.push(emote);
            }
        }

        const extendedRadius = 1.1 * radius;
        const radiusSquared = extendedRadius * extendedRadius;

        const bullets = game.bulletBarn.newBullets;
        for (let i = 0; i < bullets.length; i++) {
            const bullet = bullets[i];
            if (
                v2.lengthSqr(v2.sub(bullet.pos, player.pos)) < radiusSquared
                || v2.lengthSqr(v2.sub(bullet.clientEndPos, player.pos)) < radiusSquared
                || coldet.intersectSegmentCircle(
                    bullet.pos,
                    bullet.clientEndPos,
                    player.pos,
                    extendedRadius,
                )
            ) {
                updateMsg.bullets.push(bullet);
            }
        }

        for (let i = 0; i < game.explosionBarn.newExplosions.length; i++) {
            const explosion = game.explosionBarn.newExplosions[i];
            const rad = explosion.rad + extendedRadius;
            if (v2.lengthSqr(v2.sub(explosion.pos, player.pos)) < rad * rad) {
                updateMsg.explosions.push(explosion);
            }
        }

        const planes = this.game.planeBarn.planes;
        for (let i = 0; i < planes.length; i++) {
            const plane = planes[i];
            if (
                coldet.testCircleAabb(plane.pos, plane.rad, rect.min, rect.max)
                && coldet.testPointAabb(
                    plane.pos,
                    this.game.planeBarn.planeBounds.min,
                    this.game.planeBarn.planeBounds.max,
                )
            ) {
                updateMsg.planes.push(plane);
            }
        }
        const newAirstrikeZones = this.game.planeBarn.newAirstrikeZones;
        for (let i = 0; i < newAirstrikeZones.length; i++) {
            const zone = newAirstrikeZones[i];
            updateMsg.airstrikeZones.push(zone);
        }
    }

    getSpectateCooldown() {
        if (this.noSpecCooldown) return 0;

        return this.shouldSpectateTeam() ? 0.1 : 1;
    }

    shouldSpectateTeam() {
        if (!this.player) return false;

        const team = this.player.team || this.player.group;
        if (!team) return false;

        return !team.allDeadOrDisconnected;
    }

    getSpectablePlayers(includeCurrent = false): Player[] {
        // we want to include the player we are currently spectating
        // even if they are dead, we only switch to a new player after 2 seconds
        // and not including it in the list will mess up the index for prev/next keybinds
        const shouldSpectate = (p: Player) => {
            if (includeCurrent && p === this.spectating) return true;
            return !p.dead;
        };

        if (this.shouldSpectateTeam()) {
            const team = this.player!.team ?? this.player!.group!;

            const groupId = this.player!.groupId;
            // put our group first, then sort others by their own group
            // so on faction mode we start spectating our own group first
            return team.players.filter(shouldSpectate).toSorted((a, b) => {
                if (a.groupId === b.groupId) {
                    return a.matchDataId - b.matchDataId;
                }

                if (a.groupId === groupId) return -Infinity;
                if (b.groupId === groupId) return Infinity;

                return a.groupId - b.groupId;
            });
        } else if (!this.game.isTeamMode) {
            return this.game.playerBarn.players.filter(shouldSpectate).toSorted((a, b) => {
                if (a.groupId === b.groupId) {
                    return a.matchDataId - b.matchDataId;
                }
                return a.groupId - b.groupId;
            });
        } else {
            return this.game.playerBarn.players.filter(shouldSpectate);
        }
    }

    getNewPlayerToSpectate(): Player {
        const spectateTeam = this.shouldSpectateTeam();
        let killer: Player | undefined = undefined;
        const player = this.spectating || this.player;
        if (player && !spectateTeam) {
            killer = player.getAliveKiller();
        }
        if (killer) return killer;
        return this.getSpectablePlayers()[0];
    }

    handleSpectateMsg(spectateMsg: net.SpectateMsg): void {
        if (this.player && !this.player.dead) return;

        switch (spectateMsg.action) {
            case SpectateAction.Begin:
                if (this.spectating && !this.spectating.dead) break;
                this.spectating = this.getNewPlayerToSpectate();
                break;
            case SpectateAction.Next:
            case SpectateAction.Prev:
                this._specAction = spectateMsg.action;
                break;
        }
    }
}
