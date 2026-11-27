export interface Template {
  id: string;
  name: string;
  tagline: string;
  durationSeconds: number;
  aspect: string;
  people: string;
  poster: string;
  /** Public URL of the template's reference video, once hosted. Engines need it. */
  referenceVideoUrl: string | null;
  /** The instruction set sent to the engine with the photo + reference video. */
  instructions: string;
}

/**
 * Templates are data, not code. A new template is a new entry here,
 * with its own instruction set — existing entries are never edited.
 * The full library also lives in the public repo: templates/ in
 * github.com/cecilusmax33/ReelSwap3.2-
 */
export const TEMPLATES: Template[] = [
  {
    id: "001-scream-dance",
    name: "Scream Dance",
    tagline:
      "The \"Smalltown Boy\" scream dance — scream into the fisheye, hands clutching your head, swap, dance side by side, lunge at the camera together.",
    durationSeconds: 14,
    aspect: "9:16",
    people: "1–2 people (two photos for the two-person version)",
    poster: "/templates/scream-dance.svg",
    referenceVideoUrl: null,
    instructions: `You are given one reference video and one reference photo.

Recreate the reference video shot by shot, frame by frame, replacing the person in it with the person in the reference photo.

IDENTITY: The person in the new video is the person from the reference photo — same face, hair, body and outfit, exactly as photographed. Do not change their appearance, age, or clothing. Do not blend them with the original person.

MOVEMENT: Copy every movement from the reference video exactly — every gesture, head turn, hand position, dance step, and expression, in the same order and at the same moment it happens in the original. Nothing added, nothing skipped.

WORDS AND SYNC: Copy the mouth movements from the reference video exactly so they stay perfectly in sync with the original words and sounds. The lip movements must match the original audio beat for beat.

CAMERA AND SETTING: Keep the original video's framing, camera moves, cuts, background, and lighting exactly as they are. Change nothing except the person.

AUDIO: Keep the original audio track unchanged.

OUTPUT: Same length as the reference video, vertical 9:16. No text, no logos, no watermark.`,
  },
];

export function getTemplate(id: string): Template | undefined {
  return TEMPLATES.find((t) => t.id === id);
}
