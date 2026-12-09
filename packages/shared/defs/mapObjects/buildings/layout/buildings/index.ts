import type { StructureDef } from "../../../structureDefs.ts";
import type { BuildingDef } from "../../buildingDefs.ts";
import * as Bank from "./bank.ts";
import * as Barn from "./barn.ts";
import * as Bridges from "./bridges.ts";
import * as BrushClump from "./brushClump.ts";
import * as BunkerCloud from "./bunkerCloud.ts";
import * as BunkerConch from "./bunkerConch.ts";
import * as BunkerCrossing from "./bunkerCrossing.ts";
import * as BunkerEgg from "./bunkerEgg.ts";
import * as BunkerEye from "./bunkerEye.ts";
import * as BunkerHydra from "./bunkerHydra.ts";
import * as BunkerStorm from "./bunkerStorm.ts";
import * as BunkerTwins from "./bunkerTwins.ts";
import * as Cabin from "./cabin.ts";
import * as Cache from "./cache.ts";
import * as CacheLog from "./cacheLog.ts";
import * as CachePumpkin from "./cachePumpkin.ts";
import * as CachePumpkinAirdrop from "./cachePumpkinAirdrop.ts";
import * as Camp from "./camp.ts";
import * as CandleLit from "./candleLit.ts";
import * as Club from "./club.ts";
import * as Container from "./container.ts";
import * as DesertTown from "./desertTown.ts";
import * as Dock from "./dock.ts";
import * as GrassyCover from "./grassyCover.ts";
import * as GrassyCoverComplex from "./grassyCoverComplex.ts";
import * as Greenhouse from "./greenhouse.ts";
import * as Hedgehog from "./hedgehog.ts";
import * as HouseRed from "./houseRed.ts";
import * as Hut from "./hut.ts";
import * as Junkyard from "./junkyard.ts";
import * as KopjePatch from "./kopjePatch.ts";
import * as LoggingComplex from "./loggingComplex.ts";
import * as Mansion from "./mansion.ts";
import * as Oasis from "./oasis.ts";
import * as Outhouse from "./outhouse.ts";
import * as Perch from "./perch.ts";
import * as Police from "./police.ts";
import * as RiverTown from "./riverTown.ts";
import * as SavannahPatch from "./savannahPatch.ts";
import * as Shack from "./shack.ts";
import * as Shilo from "./shilo.ts";
import * as Teahouse from "./teahouse.ts";
import * as TeahouseComplex from "./teahouseComplex.ts";
import * as Teapavilion from "./teapavilion.ts";
import * as TeapavilionComplex from "./teapavilionComplex.ts";
import * as Warehouse from "./warehouse.ts";
import * as WarehouseComplex from "./warehouseComplex.ts";
import * as WorkshopComplex from "./workshopComplex.ts";

/**
 * Every building and structure, by layout file. Network ids follow this order
 * (file, then export, then variant); client and server always ship it together.
 * A new layout file goes in this list.
 */
const files: Array<Record<string, Record<string, BuildingDef | StructureDef>>> = [
    Bank,
    Barn,
    Bridges,
    BrushClump,
    BunkerCloud,
    BunkerConch,
    BunkerCrossing,
    BunkerEgg,
    BunkerEye,
    BunkerHydra,
    BunkerStorm,
    BunkerTwins,
    Cabin,
    Cache,
    CacheLog,
    CachePumpkin,
    CachePumpkinAirdrop,
    Camp,
    CandleLit,
    Club,
    Container,
    DesertTown,
    Dock,
    GrassyCover,
    GrassyCoverComplex,
    Greenhouse,
    Hedgehog,
    HouseRed,
    Hut,
    Junkyard,
    KopjePatch,
    LoggingComplex,
    Mansion,
    Oasis,
    Outhouse,
    Perch,
    Police,
    RiverTown,
    SavannahPatch,
    Shack,
    Shilo,
    Teahouse,
    TeahouseComplex,
    Teapavilion,
    TeapavilionComplex,
    Warehouse,
    WarehouseComplex,
    WorkshopComplex,
    // Appended so existing network ids keep their order.
];

export const BuildingDefs: Record<string, BuildingDef> = {};
export const StructureDefs: Record<string, StructureDef> = {};

for (const file of files) {
    for (const defs of Object.values(file)) {
        for (const [type, def] of Object.entries(defs)) {
            if (type in BuildingDefs || type in StructureDefs) throw new Error(`${type} is defined twice`);
            if (def.type === "building") BuildingDefs[type] = def;
            else StructureDefs[type] = def;
        }
    }
}
