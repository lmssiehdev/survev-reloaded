import type { FindGamePrivateBody } from "@survev/contracts";
import type { GameData, SpectateTokenData } from "@survev/game/game.ts";
import type { GameMode } from "@survev/game/gameOptions.ts";

export enum ProcessMsgType {
    Create,
    KeepAlive,
    UpdateData,
    AddJoinToken,
    AddSpectateToken,
    Shutdown,
}

export type WorkerCommand =
    | { type: ProcessMsgType.Create; id: string; config: GameMode }
    | { type: ProcessMsgType.KeepAlive | ProcessMsgType.Shutdown }
    | { type: ProcessMsgType.AddJoinToken; id: string; tokens: FindGamePrivateBody["playerData"]; autoFill: boolean }
    | { type: ProcessMsgType.AddSpectateToken; id: string; token: string; data: SpectateTokenData };

export type WorkerReport =
    | { type: ProcessMsgType.KeepAlive }
    | ({ type: ProcessMsgType.UpdateData } & GameData);
