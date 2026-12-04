---
id: see-it
num: 7
title: "See an allowed and a denied call"
mins: 5
lede: "Start offline with a fake proxy, no account needed. Then run it where the agent is deployed and read the decisions in the Kei audit log."
quiz:
  q: What does no matching policy mean?
  opts:
  - Allow
  - Ask the model
  - Deny
  - Retry later
  a: 2
  why: No match means no. The tool never runs, and the hint says what to add.
---

## Offline first

The example ships a fake proxy that permits `echo` [[1]] and denies `delete_everything` [[2]]. No matching policy is a deny: the tool never runs. The `reason_code` says why and the `hint` says what to do next.

```text title="npm start -- --fake" marks="1=1;2=2"
{"tool":"echo","decision":"allow",...,"reason_code":null,"hint":null,"result":"hello"}
{"tool":"delete_everything","decision":"deny",...,"reason_code":"no_matching_policy","hint":"Add a policy for this target: kei policy create --group <group> --allow <target> --workspace <workspace>"}
```

## The real run

On the server or container with a Kei runtime installation, set the socket path [[1]] and the runtime token [[2]], then start. The decisions now come from the policy bundle in your workspace.

```sh title="terminal" marks="1=1;2=2"
export KEI_RUNTIME_SOCKET_PATH="/path/to/kei-proxy.sock"
export KEI_RUNTIME_TOKEN="your-runtime-token"
npm start
```

Open Audit logs in the Kei console. Each record shows the time, the person who started the call, the agent, the tool, permit or deny, the policy that matched and, on a denial, the reason code and hint.
