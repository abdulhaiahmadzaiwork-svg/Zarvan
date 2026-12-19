// Scene definitions for the engineering explorer.
// Camera views come from each model's scene-config.json in the Zarvan 3D Visual Pack (model units).
// Overview cameras for petroleum, antimony, zinc and exploration are lowered so the horizon and sky are in frame.
// Every scene is a conceptual illustration: no reserves, grades, depths, rates or capacities are implied.

export type Vec3 = [number, number, number];

export interface SceneLabel {
  /** Node name in the GLB (as sanitised by GLTFLoader: spaces become underscores). */
  node: string;
  text: string;
  /** Where to pin the label on the node: top of its bounds (default for surface items), centre, or the cutaway face. */
  anchor?: "top" | "centre" | "front";
}

export interface SceneView {
  name: string;
  position: Vec3;
  target: Vec3;
  title: string;
  caption: string;
  labels: SceneLabel[];
}

export interface EngineeringSceneDef {
  id: SceneId;
  sector: string;
  tab: string;
  title: string;
  summary: string;
  model: string;
  poster: string;
  ground: number;
  /** Colour rock by depth instead of by the model's per-face materials. */
  unifiedStrata?: boolean;
  views: SceneView[];
}

export type SceneId =
  "petroleum" | "copper" | "antimony" | "zinc" | "exploration";

// Paths follow the build base, so the same scenes work from the site root or a self-contained preview.
const base = import.meta.env.BASE_URL;
const asset = (id: SceneId) => ({
  model: `${base}models/${id}/model.glb`,
  poster: `${base}models/${id}/poster.webp`,
});

export const engineeringScenes: Record<SceneId, EngineeringSceneDef> = {
  petroleum: {
    id: "petroleum",
    ...asset("petroleum"),
    sector: "Oil & Gas",
    tab: "Oil & Gas",
    title: "Petroleum field operations",
    summary:
      "A conceptual onshore field followed from the drilling rig to crude dispatch, with the block cut away to show the stratigraphy beneath the surface facilities.",
    ground: -44,
    views: [
      {
        name: "Overview",
        position: [150, 52, 192],
        target: [0, -6, 0],
        title: "From rig to loading bay",
        caption:
          "An exploration rig, two completed producers, a gathering line, separation, crude storage and road loading, shown on one cutaway block.",
        labels: [
          { node: "Crown_block", text: "Drilling rig" },
          { node: "Horizontal_separation_vessel", text: "Separation" },
          { node: "Crude_storage_tank_0_roof", text: "Crude storage" },
        ],
      },
      {
        name: "Drilling",
        position: [-70, 28, 90],
        target: [-36, -5, 24],
        title: "Drilling the well",
        caption:
          "The top drive turns the drill string while the bit cuts through successive formations. Mud pumps circulate drilling fluid down the string and return cuttings to surface.",
        labels: [
          { node: "Crown_block", text: "Crown block" },
          { node: "Animated_top_drive", text: "Top drive" },
          { node: "Mud_pump_and_drive", text: "Mud pump" },
          { node: "Generator_skid", text: "Power generation" },
          {
            node: "Drill_well_surface_casing",
            text: "Surface casing",
            anchor: "centre",
          },
          { node: "Animated_rotating_drill_bit", text: "Drill bit" },
        ],
      },
      {
        name: "Well cutaway",
        position: [-10, 9, 83],
        target: [-12, -17, 25],
        title: "Inside the completed well",
        caption:
          "Production tubing carries fluid from the reservoir interval to the wellhead. The porous sandstone represents a conceptual reservoir, not a mapped horizon, and the tracers show direction of flow only.",
        labels: [
          { node: "Production_wellhead_stem", text: "Wellhead" },
          {
            node: "Visible_production_tubing_0",
            text: "Production tubing",
            anchor: "centre",
          },
          {
            node: "Visible_completed_casing",
            text: "Casing",
            anchor: "centre",
          },
          {
            node: "Stratigraphic_unit_02",
            text: "Reservoir sandstone (conceptual)",
          },
        ],
      },
      {
        name: "Production",
        position: [44, 23, 80],
        target: [7, -5, 20],
        title: "Gathering the production",
        caption:
          "Each producing well is fitted with a wellhead and valve assembly. Flowlines carry the wellstream to a gathering manifold ahead of the processing facility.",
        labels: [
          { node: "Tree_outlet_and_valves001", text: "Wellhead valves" },
          { node: "Gathering_line_0_2", text: "Gathering line" },
          { node: "Gathering_manifold_0", text: "Gathering manifold" },
        ],
      },
      {
        name: "Surface facility",
        position: [81, 44, 63],
        target: [34, 3, -7],
        title: "Separation, storage and dispatch",
        caption:
          "Separators divide the wellstream into oil, gas and water. Treated crude is pumped to storage tanks and transferred to road tankers at the loading bay.",
        labels: [
          { node: "Separator_overhead_nozzle", text: "Separators" },
          { node: "Transfer_pump_motor001", text: "Transfer pumps" },
          { node: "Crude_storage_tank_0_roof", text: "Crude storage tanks" },
          { node: "Tanker_loading_platform_canopy", text: "Tanker loading" },
        ],
      },
    ],
  },
  copper: {
    id: "copper",
    ...asset("copper"),
    sector: "Mining & Minerals",
    tab: "Copper",
    title: "Open-pit copper operation",
    summary:
      "A conceptual open pit with benches and a rim haul route, feeding a primary crusher, grinding mills, flotation and a thickener.",
    ground: -38,
    unifiedStrata: true,
    views: [
      {
        name: "Overview",
        position: [123, 111, 153],
        target: [0, -8, 0],
        title: "Pit to concentrator",
        caption:
          "Ore is drilled, blasted and loaded in the pit, hauled to the primary crusher and conveyed to the processing plant. The block section shows the rock beneath the pit floor.",
        labels: [
          { node: "Pit_floor", text: "Open pit" },
          { node: "Crusher_housing", text: "Primary crusher" },
          { node: "Grinding_building_roof", text: "Grinding" },
          { node: "Thickener_tank", text: "Thickener" },
        ],
      },
      {
        name: "Open pit",
        position: [-6, 64, 76],
        target: [-19, -10, 3],
        title: "Benches and haul roads",
        caption:
          "The pit is excavated in benches that keep the walls stable and give access for equipment. Haul trucks climb the ramp and rim road to deliver ore to the crusher.",
        labels: [
          { node: "Pit_floor", text: "Pit floor" },
          { node: "Rim_haul_route", text: "Rim haul road", anchor: "front" },
          { node: "Bench_rock_fragment", text: "Bench" },
        ],
      },
      {
        name: "Processing plant",
        position: [76, 32, 55],
        target: [44, 1, -7],
        title: "Crushing, grinding and flotation",
        caption:
          "Crushed ore moves by conveyor to a stockpile and on to the grinding mills. Flotation cells separate the copper-bearing minerals, and the thickener recovers water from the concentrate.",
        labels: [
          { node: "Receiving_hopper", text: "Receiving hopper" },
          { node: "Conveyor_trough", text: "Conveyor" },
          { node: "Crushed_ore_stockpile", text: "Stockpile" },
          { node: "Grinding_mill_shell", text: "Grinding mills" },
          { node: "Flotation_cell", text: "Flotation cells" },
          { node: "Thickener_tank", text: "Thickener" },
        ],
      },
    ],
  },
  antimony: {
    id: "antimony",
    ...asset("antimony"),
    sector: "Mining & Minerals",
    tab: "Antimony",
    title: "Underground antimony mine",
    summary:
      "A conceptual vein-hosted deposit reached by a decline, with mining levels cut away and a surface plant for crushing, sorting and beneficiation.",
    ground: -43,
    views: [
      {
        name: "Overview",
        position: [118, 46, 186],
        target: [0, -9, 0],
        title: "Decline, levels and plant",
        caption:
          "A decline from the portal reaches the mining levels. Ore is hauled to surface and treated in the crushing and concentrating plant.",
        labels: [
          { node: "Portal_retaining_header", text: "Portal" },
          { node: "Illustrative_stibnite_vein_0", text: "Stibnite veins" },
          { node: "Concentrator_roof", text: "Concentrator" },
        ],
      },
      {
        name: "Mine workings",
        position: [6, 12, 105],
        target: [0, -18, 25],
        title: "Mining levels",
        caption:
          "Horizontal drifts on each level follow the mineralised structures. Underground haul vehicles carry broken ore towards the decline.",
        labels: [
          { node: "Exposed_drift_floor", text: "Upper level drift" },
          { node: "Exposed_drift_floor001", text: "Lower level drift" },
          { node: "Decline_road_exposed_section", text: "Decline" },
        ],
      },
      {
        name: "Veins & haulage",
        position: [-31, 11, 77],
        target: [-13, -22, 25],
        title: "Stibnite veins and haulage",
        caption:
          "Antimony occurs mainly as stibnite in narrow, steeply dipping veins. The vein geometry shown here is illustrative and does not represent a surveyed orebody.",
        labels: [
          {
            node: "Illustrative_stibnite_vein_0",
            text: "Stibnite vein (illustrative)",
          },
          { node: "Decline_road_exposed_section001", text: "Decline" },
          {
            node: "Animated_underground_haul_vehicle_12_cabin",
            text: "Underground haul vehicle",
          },
        ],
      },
      {
        name: "Surface plant",
        position: [71, 39, 59],
        target: [29, 3, -17],
        title: "Crushing, sorting and beneficiation",
        caption:
          "Ore is reduced in an enclosed primary crusher and conveyed to a stockpile. Sorting and beneficiation upgrade the feed before the concentrate is handled under cover.",
        labels: [
          { node: "Enclosed_primary_crusher", text: "Primary crusher" },
          { node: "Crushed_ore_stockpile", text: "Stockpile" },
          {
            node: "Ore_sorting_and_beneficiation",
            text: "Sorting and beneficiation",
          },
          {
            node: "Covered_concentrate_handling",
            text: "Concentrate handling",
          },
        ],
      },
    ],
  },
  zinc: {
    id: "zinc",
    ...asset("zinc"),
    sector: "Mining & Minerals",
    tab: "Zinc",
    title: "Underground zinc mine",
    summary:
      "A conceptual stratabound zinc deposit worked from a vertical shaft, with ore hoisted to a surface plant for crushing, flotation and concentrate thickening.",
    ground: -43,
    views: [
      {
        name: "Overview",
        position: [118, 46, 186],
        target: [0, -9, 0],
        title: "Shaft, levels and concentrator",
        caption:
          "A headframe and hoist serve the shaft. Levels driven from the shaft give access to the mineralised horizons, and the surface plant produces a zinc concentrate.",
        labels: [
          { node: "Hoist_sheave", text: "Headframe" },
          {
            node: "Representative_stratabound_zinc_mineralised_zone",
            text: "Mineralised zone",
          },
          { node: "Concentrator_roof", text: "Concentrator" },
        ],
      },
      {
        name: "Shaft & hoist",
        position: [-59, 15, 85],
        target: [-33, -15, 25],
        title: "Shaft and hoisting",
        caption:
          "The conveyance runs in guides between the shaft collar and the working levels, carrying ore up and personnel and materials down.",
        labels: [
          { node: "Hoist_sheave", text: "Hoist sheave" },
          {
            node: "Animated_shaft_conveyance",
            text: "Shaft conveyance",
            anchor: "front",
          },
          { node: "Decline_road_exposed_section", text: "Decline" },
        ],
      },
      {
        name: "Ore zone & levels",
        position: [12, 11, 99],
        target: [3, -22, 25],
        title: "Stratabound mineralisation",
        caption:
          "Zinc sulphide mineralisation follows favourable beds within the host sequence. The zones shown here are representative and are not modelled from drilling data.",
        labels: [
          {
            node: "Representative_stratabound_zinc_mineralised_zone",
            text: "Mineralised zone (representative)",
          },
          { node: "Lower_mineralised_horizon", text: "Lower horizon" },
          { node: "Exposed_drift_floor", text: "Level drift" },
        ],
      },
      {
        name: "Flotation plant",
        position: [73, 40, 59],
        target: [30, 3, -17],
        title: "Crushing, flotation and thickening",
        caption:
          "Crushed and ground ore is conditioned in agitated flotation cells. The zinc concentrate is then thickened before filtration and dispatch.",
        labels: [
          { node: "Enclosed_primary_crusher", text: "Primary crusher" },
          { node: "Flotation_cell_0", text: "Flotation cells" },
          { node: "Concentrate_thickener_roof", text: "Concentrate thickener" },
        ],
      },
    ],
  },
  exploration: {
    id: "exploration",
    ...asset("exploration"),
    sector: "Oil & Gas",
    tab: "Exploration",
    title: "Seismic exploration",
    summary:
      "A conceptual land seismic survey: a source vehicle generates energy, receivers along the line record the returning signal and boreholes tie the interpretation to the stratigraphy.",
    ground: -35,
    views: [
      {
        name: "Overview",
        position: [128, 46, 176],
        target: [0, -7, 0],
        title: "Imaging the subsurface",
        caption:
          "Seismic surveys record energy reflected from boundaries between rock layers. The result guides where to drill, long before any well is spudded.",
        labels: [
          { node: "Seismic_source_vehicle_base", text: "Source vehicle" },
          { node: "Illustrative_receiver_cable_0", text: "Receiver line" },
          { node: "Field_survey_control_cabin", text: "Recording unit" },
        ],
      },
      {
        name: "Receiver line",
        position: [28, 33, 73],
        target: [0, 0, 9],
        title: "Receivers along the line",
        caption:
          "Geophones planted at regular stations along the survey line record ground motion and send it by cable to the recording unit.",
        labels: [
          { node: "Geophone_station_0", text: "Geophone station" },
          { node: "Illustrative_receiver_cable_0", text: "Receiver cable" },
          { node: "Survey_line_track", text: "Survey line" },
        ],
      },
      {
        name: "Source & wavefront",
        position: [-29, 11, 74],
        target: [-18, -14, 24],
        title: "Source and wavefront",
        caption:
          "The source plate sends energy into the ground. Expanding wavefronts are drawn for illustration only and are not a calculated wave-propagation model.",
        labels: [
          { node: "Animated_conceptual_source_plate", text: "Source plate" },
          {
            node: "Animated_conceptual_seismic_wavefront_0",
            text: "Wavefront (illustrative)",
          },
        ],
      },
      {
        name: "Borehole ties",
        position: [34, 12, 80],
        target: [17, -13, 24],
        title: "Tying seismic to wells",
        caption:
          "Borehole records give depth control. Matching formation boundaries in the wells to seismic reflections converts the survey into an interpreted geological model.",
        labels: [
          {
            node: "Exploration_borehole_trace",
            text: "Exploration borehole",
            anchor: "centre",
          },
          { node: "Illustrative_stratigraphic_tie", text: "Stratigraphic tie" },
          {
            node: "Exploration_borehole_trace001",
            text: "Second borehole",
            anchor: "centre",
          },
        ],
      },
    ],
  },
};

export const conceptualNotice =
  "Conceptual engineering illustration. Geometry, scale and processes are simplified and do not represent a specific site, reserve, grade, depth or capacity.";
