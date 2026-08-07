# Buzz → Editorial Control Room Submission Contract

## Button behavior

The final Buzz action is named **Submit to Editorial**. It is available only after the category director marks the draft complete. The action must preserve the current Buzz draft and revision; it must not delete or overwrite the working record.

## Required package

The action sends:

```text
title
category: Food | Sex | Alcohol
format
reader_promise
author_name
author_email
article_body
sources_and_claims
image_assets[]
image_captions[]
image_alt_text[]
image_credits[]
rights_attestation
disclosure
safety_or_legal_notes
buzz_draft_url
buzz_revision_id
edition_target
submitted_at
```

The submission is assigned a stable external ID from the Buzz revision ID. Repeating the action for the same revision must update or return the existing submission rather than create a duplicate.

## Handoff behavior

1. Create a private control-room record with status `received`.
2. Store the complete payload and a submission audit event.
3. Send a receipt/backup copy to `editorial@foodsexalcohol.com`.
4. Return the submission ID and status to Buzz.
5. Keep the Buzz draft unchanged until the owner requests an exact revision.

The email is a recovery copy and human notification. The database/control-room record is canonical.

## What the director sees next

The director does not publish. The owner moves the record through triage, requests missing information if needed, accepts or rejects it, and converts accepted work into the story pipeline.

## Failure behavior

If the control room cannot be reached, Buzz must show a clear failure message and retain the draft. It must not report success. A retry must use the same external ID so the recovery attempt is idempotent.
