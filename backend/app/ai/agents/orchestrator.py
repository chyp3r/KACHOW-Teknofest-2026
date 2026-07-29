from typing import Optional

from app.ai.agents.base import BaseAgent
from app.ai.llms.base import BaseLLMClient
from app.ai.prompts.manager import PromptManager


class OrchestratorAgent(BaseAgent):
    """Orchestrator Agent responsible for coordinating workflows and delegating tasks to other agents."""

    def __init__(
        self,
        llm_client: BaseLLMClient,
        prompt_manager: Optional[PromptManager] = None,
    ):
        pm = prompt_manager or PromptManager()
        system_prompt = pm.get_template("orchestrator")
        super().__init__(
            llm_client=llm_client,
            name="OrchestratorAgent",
            description="Coordinates multi-agent workflows, plans steps, and delegates tasks.",
            system_prompt=system_prompt,
        )
