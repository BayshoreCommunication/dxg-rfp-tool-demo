"use client";

import { AnimatePresence, motion } from "framer-motion";

import { useDemo } from "@/components/demo-player/DemoStore";
import type { SceneId } from "@/data/tours";
import ClarificationScene from "./ClarificationScene";
import ComparisonScene from "./ComparisonScene";
import DashboardHomeScene from "./DashboardHomeScene";
import DashboardScene from "./DashboardScene";
import EmailCampaignScene from "./EmailCampaignScene";
import PublishScene from "./PublishScene";
import ReadinessScene from "./ReadinessScene";
import RecommendationScene from "./RecommendationScene";
import RequirementsScene from "./RequirementsScene";
import ResponsesScene from "./ResponsesScene";
import SourcesScene from "./SourcesScene";

const scenes: Record<SceneId, () => React.ReactElement> = {
  "dashboard-home": DashboardHomeScene,
  dashboard: DashboardScene,
  sources: SourcesScene,
  requirements: RequirementsScene,
  clarification: ClarificationScene,
  readiness: ReadinessScene,
  publish: PublishScene,
  campaign: EmailCampaignScene,
  responses: ResponsesScene,
  comparison: ComparisonScene,
  recommendation: RecommendationScene,
};

export default function SceneRouter() {
  const { step, reducedMotion } = useDemo();
  const Scene = scenes[step.scene];

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={step.scene}
        initial={reducedMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={reducedMotion ? { opacity: 1 } : { opacity: 0 }}
        transition={{ duration: reducedMotion ? 0 : 0.16, ease: "easeOut" }}
        data-testid={`scene-${step.scene}`}
        className="h-full min-h-0"
      >
        <Scene />
      </motion.div>
    </AnimatePresence>
  );
}
