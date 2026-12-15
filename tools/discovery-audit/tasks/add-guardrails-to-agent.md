---
persona: A developer who built their own agent loop (or uses an agent framework) and now has to check every tool call against a policy and log the decision.
persona_id: B
start: "{{marketing}}/"
goal: Find how to add policy checks and audit logging to the tool calls your own agent makes.
success_url: "{{docs}}/agentware/build/policy-and-audit,{{docs}}/agentware/build/audit-agent-tool-calls"
success_text:
max_steps: 15
---

You wrote your own agent. It calls tools (a shell, an API, a database) and
your security team wants each call allowed or denied by a policy, with a
record of every decision. You do not want to rewrite the agent.

Success means you are on the docs page that shows how to put a policy check
and an audit record in front of your agent's tool calls.
