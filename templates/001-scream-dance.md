# Template 001 — The Scream Dance

- **Trend:** the "Smalltown Boy" scream dance — a person screams into a fisheye lens with both hands clutching their head while another dances behind, then they swap, dance side by side to Bronski Beat's 1984 "Smalltown Boy," and lunge at the camera together.
- **Source clip:** MePic - AI Photo Editor PRO, "Join the viral scream dance trend" (posted 2026-11-04).
- **Inputs:** the reference (template) video + one photo. Two-person version: two photos.
- **Output:** vertical 9:16, same length as the reference video, original audio unchanged.

## How it works

The AI is given the instruction set below for this video. When an image is uploaded, the subject replaces the person in the original video, with the exact movements and words perfectly in sync with the original. The outcome is a new video starring the uploaded image.

## Instruction set

```
You are given one reference video and one reference photo.

Recreate the reference video shot by shot, frame by frame, replacing the person in it with the person in the reference photo.

IDENTITY: The person in the new video is the person from the reference photo — same face, hair, body and outfit, exactly as photographed. Do not change their appearance, age, or clothing. Do not blend them with the original person.

MOVEMENT: Copy every movement from the reference video exactly — every gesture, head turn, hand position, dance step, and expression, in the same order and at the same moment it happens in the original. Nothing added, nothing skipped.

WORDS AND SYNC: Copy the mouth movements from the reference video exactly so they stay perfectly in sync with the original words and sounds. The lip movements must match the original audio beat for beat.

CAMERA AND SETTING: Keep the original video's framing, camera moves, cuts, background, and lighting exactly as they are. Change nothing except the person.

AUDIO: Keep the original audio track unchanged.

OUTPUT: Same length as the reference video, vertical 9:16. No text, no logos, no watermark.
```

## Two-person version

Same instructions, with two photos — photo one replaces the first person in the video, photo two replaces the second, and the two never swap.

## How to run it

Use a tool that takes both a reference video and reference photos (video-to-video, not text-to-video): feed the original clip as the video reference, the photo as the image reference, and paste the instruction set above as the prompt. For the free local path, use the Wan 2.2 Animate workflow in [`../workflow/`](../workflow/).
