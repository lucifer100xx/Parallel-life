import type { StoryEvent } from "@/domain/events/schema";
import { CH1_EVENTS } from "@/domain/events/chapters/ch1-early-childhood";
import { CH2_EVENTS } from "@/domain/events/chapters/ch2-primary-school";
import { CH3_EVENTS } from "@/domain/events/chapters/ch3-school-life";
import { CH4_EVENTS } from "@/domain/events/chapters/ch4-college-life";
import { CH5_EVENTS } from "@/domain/events/chapters/ch5-university-youth";
import { CH6_EVENTS } from "@/domain/events/chapters/ch6-career-adult";
import { CH7_EVENTS } from "@/domain/events/chapters/ch7-midlife";
import { CH8_EVENTS } from "@/domain/events/chapters/ch8-retirement-legacy";

export const ALL_STORY_EVENTS: StoryEvent[] = [
  ...CH1_EVENTS,
  ...CH2_EVENTS,
  ...CH3_EVENTS,
  ...CH4_EVENTS,
  ...CH5_EVENTS,
  ...CH6_EVENTS,
  ...CH7_EVENTS,
  ...CH8_EVENTS,
];

export const STORY_EVENT_MAP = new Map<string, StoryEvent>(
  ALL_STORY_EVENTS.map((ev) => [ev.code, ev])
);

export function getStoryEventByCode(code: string): StoryEvent | undefined {
  return STORY_EVENT_MAP.get(code);
}
