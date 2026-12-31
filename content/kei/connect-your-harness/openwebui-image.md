---
title: Get and run the openwebui-kei image
description: "Step 5 of the Open WebUI setup: pull or mirror the openwebui-kei image by digest, and run it as UID and GID 10001."
type: read-and-use
product: kei
nav_group: Roll out to your organization
nav_order: 106
nav_parent: kei/connect-your-harness/openwebui
---

# Get and run the openwebui-kei image

This is step 5 of [Set up Open WebUI with Kei](/kei/connect-your-harness/openwebui). `openwebui-kei` is on ECR Public and needs no credentials: `public.ecr.aws/o1a1k4g0/openwebui-kei`. Each GitHub release of HaikeiLabs/kei-openwebui has an `IMAGE_DIGEST.txt`. Deploy its `image=` line, the digest, never the tag. The repository is private today: if you can't open its releases, ask Haikei for the release's digest.

```bash
docker pull public.ecr.aws/o1a1k4g0/openwebui-kei@sha256:<digest>
```

To mirror into your own registry, copy by digest so the digest doesn't change. Azure Container Registry:

```bash
az acr import --name <your-acr> \
  --source public.ecr.aws/o1a1k4g0/openwebui-kei@sha256:<digest> \
  --image openwebui-kei:<tag>
```

Then deploy `<your-acr>.azurecr.io/openwebui-kei@sha256:<digest>`. Other registries: any tool that copies a manifest by digest (for example `crane copy` or `skopeo copy`) works the same way.

Use **v0.6.1 or later** for the Open WebUI license files shipped in the image at `/licenses/open-webui/`. The tools file in [step 7](/kei/connect-your-harness/openwebui-tools-file) uses `kei.tool-manifest/v4`; Kei accepts only v4 manifests.

## Run as UID and GID 10001

The image runs as user `kei`, **UID 10001, GID 10001**. Set your platform's container user, and any `runAsUser`, `runAsGroup`, `fsGroup`, and the owner of mounted volumes, to 10001. A template that defaults to 1000 makes the supervisor refuse to start with `KEI_RUNTIME_STATE_DIR (...) is not a writable directory; refusing to start`.
