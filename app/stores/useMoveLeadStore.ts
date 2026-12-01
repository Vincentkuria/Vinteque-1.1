import { defineStore } from "pinia";

export const useMoveLeadStore = defineStore("moveLeadStore", () => {
  const moveTo = ref<string | null>(null); // This will hold the target stageId to which the lead is being moved
  const moveFrom = ref<string | null>(null);
  const movingLead = ref<Lead | null>(null);
  const failedMoves = ref<string[]>([]);

  return {
    moveTo,
    moveFrom,
    movingLead,
    failedMoves,
  };
});
