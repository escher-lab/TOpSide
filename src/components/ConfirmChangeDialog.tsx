import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from "@ui-sdk/react/alert-dialog"
import type { PreviewChange, Tweak } from "../lib/types"
import { DiffView } from "./DiffView"

export interface PendingChange {
  mode: "apply" | "revert"
  tweak: Tweak
  enabled: boolean
  changes: PreviewChange[]
  historyId?: number
}

export function ConfirmChangeDialog({
  pending,
  error,
  onCancel,
  onConfirm,
}: {
  pending: PendingChange | null
  error: string | null
  onCancel: () => void
  onConfirm: () => Promise<void>
}) {
  const open = pending !== null
  const applying = pending?.mode === "apply"
  const title = applying ? "Apply this change?" : "Undo this change?"

  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (!next) onCancel()
      }}
      pendingAnnouncement="Applying the change…"
    >
      <AlertDialogBackdrop />
      <AlertDialogContent>
        {pending && (
          <>
            <AlertDialogTitle>{title}</AlertDialogTitle>
            <AlertDialogDescription>
              {applying
                ? `${pending.tweak.title} will be turned ${pending.enabled ? "on" : "off"} for your Windows account.`
                : `The registry values recorded before ${pending.tweak.title} was changed will be put back. The history entry stays, marked as undone.`}
            </AlertDialogDescription>
            <DiffView changes={pending.changes} />
            {error && (
              <div className="banner banner-negative" role="alert">
                <span>{error}</span>
              </div>
            )}
            <footer>
              <AlertDialogClose className="btn">Cancel</AlertDialogClose>
              <AlertDialogClose
                className="btn btn-contrast"
                value="confirm"
                data-agent-confirm="Writes these values to the Windows registry on this PC"
                action={() => onConfirm()}
              >
                {applying ? "Apply change" : "Undo change"}
              </AlertDialogClose>
            </footer>
          </>
        )}
      </AlertDialogContent>
    </AlertDialog>
  )
}
