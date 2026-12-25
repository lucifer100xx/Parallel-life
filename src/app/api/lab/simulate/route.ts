import { z } from "zod";
import { runSimulationLab } from "@/domain/simulation/engine";
import { ok, handleRouteError } from "@/lib/http";

const LabInputSchema = z.object({
  category: z.enum([
    "job_vs_business",
    "higher_studies_vs_job",
    "stay_bd_vs_abroad",
    "early_skill",
    "time_allocation",
    "career_switch",
  ]),
  horizonYears: z.number().int().min(1).max(25).default(10),
  startingMonthlyIncomeBdt: z.number().int().min(5000).max(5000000).default(45000),
  monthlyExpenseBdt: z.number().int().min(5000).max(3000000).default(30000),
  initialSavingsBdt: z.number().int().min(0).max(50000000).default(100000),
  weeklySkillHours: z.number().int().min(0).max(40).default(8),
  familySupportHours: z.number().int().min(0).max(40).default(10),
  riskTolerance: z.enum(["cautious", "balanced", "bold"]).default("balanced"),
});

export async function POST(request: Request) {
  try {
    const body = LabInputSchema.parse(await request.json());
    const result = runSimulationLab(body);
    return ok({ result });
  } catch (err) {
    return handleRouteError(err, "POST /api/lab/simulate");
  }
}
