import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { copy } from "@/content/copy.he";
import { fill } from "@/lib/format";
import { MeditationTile } from "./MeditationTile";

afterEach(cleanup);

const play = (n: number) => screen.queryByRole("button", { name: fill(copy.a11y.video.playMeditation, { n }) });

describe("MeditationTile", () => {
  it("a meditation video wins over the recording: video player, no audio, no length choice, transcript", () => {
    const { container } = render(<MeditationTile day={3} videoAvailable audioAvailable transcript={["שורה"]} />);
    expect(play(3)).not.toHaveAttribute("aria-disabled");
    expect(container.querySelector("audio")).toBeNull();
    expect(container.querySelector("fieldset")).toBeNull();
    expect(screen.getByRole("heading", { name: copy.today.audio.title })).toBeInTheDocument();
    expect(screen.getByText(copy.today.audio.videoTranscript)).toBeInTheDocument();
  });
  it("without a video it falls back to the recording", () => {
    const { container } = render(<MeditationTile day={3} videoAvailable={false} audioAvailable />);
    expect(container.querySelector("audio")).not.toBeNull();
    expect(play(3)).toBeNull();
  });
  it("with neither: the video player waits, with the pending note", () => {
    render(<MeditationTile day={2} videoAvailable={false} audioAvailable={false} />);
    expect(play(2)).toHaveAttribute("aria-disabled", "true");
    expect(screen.getByText(copy.today.audio.videoPending)).toBeInTheDocument();
  });
});
