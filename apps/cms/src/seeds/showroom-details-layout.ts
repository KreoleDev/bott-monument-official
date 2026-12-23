import type { Core } from "@strapi/strapi";

const UID = "showroom.details";
const LAYOUT_VERSION = "showroom-details-layout-v1";

const LINES = [
  { name: "visitTitle", label: "Visit title" },
  { name: "location", label: "Location" },
  { name: "appointment", label: "Appointment" },
  { name: "hours", label: "Hours" },
] as const;

type EditRow = { name: string; size: number }[];
type Metadata = { edit?: Record<string, unknown>; list?: Record<string, unknown> };
type Configuration = {
  layouts: { edit: EditRow[] } & Record<string, unknown>;
  metadatas: Record<string, Metadata>;
} & Record<string, unknown>;

/**
 * Put each showroom line's color and size on the same row as its text in the
 * Strapi editor. Runs once, so later changes made in "Configure the view" stay.
 */
export async function seedShowroomDetailsLayout(strapi: Core.Strapi) {
  try {
    await applyLayout(strapi);
    await applyMoveLabels(strapi);
    await applyBackgroundLayout(strapi);
  } catch (error) {
    strapi.log.warn(
      `Showroom details layout was not applied: ${error instanceof Error ? error.message : "Unknown error"}`,
    );
  }
}

async function applyLayout(strapi: Core.Strapi) {
  const store = strapi.store({ type: "plugin", name: "bott-monument" });
  if (await store.get({ key: LAYOUT_VERSION })) return;

  const service = strapi.plugin("content-manager").service("components");
  const component = service.findComponent(UID);
  if (!component) return;

  const config = (await service.findConfiguration(component)) as Configuration & {
    uid?: string;
    category?: string;
  };
  const { uid: _uid, category: _category, ...configuration } = config;
  void _uid;
  void _category;

  const edit: EditRow[] = LINES.map(({ name }) => [
    { name, size: 6 },
    { name: `${name}Color`, size: 3 },
    { name: `${name}Size`, size: 3 },
  ]);
  edit.push([{ name: "statistics", size: 12 }]);

  const metadatas = { ...configuration.metadatas };
  for (const { name, label } of LINES) {
    for (const [suffix, text, description] of [
      ["Color", `${label} color`, "Hex color, e.g. #1F2A36. Empty keeps the default."],
      ["Size", `${label} size`, "Medium is the default size."],
    ] as const) {
      const key = `${name}${suffix}`;
      const current = metadatas[key] ?? {};
      metadatas[key] = {
        ...current,
        edit: { ...(current.edit ?? {}), label: text, description },
      };
    }
  }

  await service.updateConfiguration(component, {
    ...configuration,
    metadatas,
    layouts: { ...configuration.layouts, edit },
  });
  await store.set({ key: LAYOUT_VERSION, value: true });
}

const MOVE_LABELS_VERSION = "showroom-move-labels-v1";

/** Explain the text move settings on the Showroom section, once. */
async function applyMoveLabels(strapi: Core.Strapi) {
  const store = strapi.store({ type: "plugin", name: "bott-monument" });
  if (await store.get({ key: MOVE_LABELS_VERSION })) return;

  const service = strapi.plugin("content-manager").service("components");
  const component = service.findComponent("pages.showroom");
  if (!component) return;

  const config = (await service.findConfiguration(component)) as Configuration & {
    uid?: string;
    category?: string;
  };
  const { uid: _uid, category: _category, ...configuration } = config;
  void _uid;
  void _category;

  const labels = {
    textMoveHorizontal: [
      "Move text left / right",
      "-10 to 10. Negative moves left, positive moves right. Each step is 5% of the photo width. 0 is the default.",
    ],
    textMoveVertical: [
      "Move text up / down",
      "-10 to 10. Negative moves up, positive moves down. Each step is 5% of the photo height. 0 is the default.",
    ],
  } as const;

  const metadatas = { ...configuration.metadatas };
  for (const [key, [label, description]] of Object.entries(labels)) {
    const current = metadatas[key] ?? {};
    metadatas[key] = { ...current, edit: { ...(current.edit ?? {}), label, description } };
  }

  await service.updateConfiguration(component, { ...configuration, metadatas });
  await store.set({ key: MOVE_LABELS_VERSION, value: true });
}

const BACKGROUND_LAYOUT_VERSION = "showroom-details-background-v1";

/** Put the details background settings on one row, right after the text lines, once. */
async function applyBackgroundLayout(strapi: Core.Strapi) {
  const store = strapi.store({ type: "plugin", name: "bott-monument" });
  if (await store.get({ key: BACKGROUND_LAYOUT_VERSION })) return;

  const service = strapi.plugin("content-manager").service("components");
  const component = service.findComponent(UID);
  if (!component) return;

  const config = (await service.findConfiguration(component)) as Configuration & {
    uid?: string;
    category?: string;
  };
  const { uid: _uid, category: _category, ...configuration } = config;
  void _uid;
  void _category;

  const labels: Record<string, [string, string]> = {
    detailsBackgroundColor: [
      "Details background color",
      "Hex color behind the location, appointment and hours only, e.g. #1C2733. Empty shows no background.",
    ],
    detailsBackgroundOpacity: [
      "Details background opacity",
      "0 to 100. 100 is solid, lower lets the photo show through. 85 is the default.",
    ],
  };

  const metadatas = { ...configuration.metadatas };
  for (const [key, [label, description]] of Object.entries(labels)) {
    const current = metadatas[key] ?? {};
    metadatas[key] = { ...current, edit: { ...(current.edit ?? {}), label, description } };
  }

  const edit = configuration.layouts.edit
    .map((row) => row.filter(({ name }) => !(name in labels)))
    .filter((row) => row.length > 0);
  const statistics = edit.findIndex((row) => row.some(({ name }) => name === "statistics"));
  edit.splice(statistics === -1 ? edit.length : statistics, 0, [
    { name: "detailsBackgroundColor", size: 6 },
    { name: "detailsBackgroundOpacity", size: 6 },
  ]);

  await service.updateConfiguration(component, {
    ...configuration,
    metadatas,
    layouts: { ...configuration.layouts, edit },
  });
  await store.set({ key: BACKGROUND_LAYOUT_VERSION, value: true });
}
