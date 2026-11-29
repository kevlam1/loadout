// The ready games: each has a file in this folder and status 'ready' in src/catalog.mjs (scripts/test-catalog.mjs checks
// the two agree). gameDef(id) joins a game's slots with its catalog entry (name, color, short label).
import { gameById } from '../catalog.mjs'
import lol from './lol.mjs'
import valorant from './valorant.mjs'
import tft from './tft.mjs'
import wildRift from './wild-rift.mjs'
import dota from './dota-2.mjs'
import pokemonUnite from './pokemon-unite.mjs'
import clashRoyale from './clash-royale.mjs'
import brawlStars from './brawl-stars.mjs'
import chess from './chess.mjs'
import aoe2 from './aoe2.mjs'
import sc2 from './sc2.mjs'
import hearthstone from './hearthstone.mjs'
import marvelSnap from './marvel-snap.mjs'
import pokemonVgc from './pokemon-vgc.mjs'
import apex from './apex.mjs'
import marvelRivals from './marvel-rivals.mjs'
import overwatch from './overwatch-2.mjs'
import deadlock from './deadlock.mjs'
import r6siege from './r6-siege.mjs'
import destiny2 from './destiny-2.mjs'
import tf2 from './tf2.mjs'
import cs2 from './cs2.mjs'
import fortnite from './fortnite.mjs'
import warzone from './warzone.mjs'
import haloInfinite from './halo-infinite.mjs'
import splitgate from './splitgate-2.mjs'
import sf6 from './sf6.mjs'
import tekken8 from './tekken-8.mjs'
import mk1 from './mk1.mjs'
import ggst from './ggst.mjs'
import dbfz from './dbfz.mjs'
import kofXv from './kof-xv.mjs'
import gbvsr from './gbvsr.mjs'
import fatalFury from './fatal-fury-cotw.mjs'
import vf5 from './vf5-revo.mjs'
import uni2 from './uni2.mjs'
import twoXko from './2xko.mjs'
import rivals2 from './rivals-2.mjs'
import genshin from './genshin.mjs'
import zzz from './zzz.mjs'
import eldenRing from './elden-ring.mjs'
import rocketLeague from './rocket-league.mjs'
import mcsr from './mcsr.mjs'
import brawlhalla from './brawlhalla.mjs'
import mvc from './mvc.mjs'
import skullgirls from './skullgirls.mjs'
import meltyBlood from './melty-blood.mjs'

const DEFS = [lol, valorant, tft, wildRift, dota, pokemonUnite, clashRoyale, brawlStars, chess, aoe2, sc2, hearthstone, marvelSnap, pokemonVgc, apex, marvelRivals, overwatch, deadlock, r6siege, destiny2, tf2, cs2, fortnite, warzone, haloInfinite, splitgate, sf6, tekken8, mk1, ggst, dbfz, kofXv, gbvsr, fatalFury, vf5, uni2, twoXko, rivals2, genshin, zzz, eldenRing, rocketLeague, mcsr, brawlhalla, mvc, skullgirls, meltyBlood]

export const READY_IDS = DEFS.map((d) => d.id)
const merged = new Map(DEFS.map((d) => [d.id, { ...gameById(d.id), ...d }]))
export const gameDef = (id) => merged.get(id)
export const readyGames = () => [...merged.values()]

// Every data list a ready game's slots use, like 'lol/champions' (the page loads data/<source>.json).
export const sourcesFor = (ids = READY_IDS) => [...new Set(ids.flatMap((id) => (merged.get(id)?.slots ?? []).map((s) => s.source).filter(Boolean)))]
