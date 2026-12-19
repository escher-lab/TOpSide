import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@ui-sdk/react/dialog"
import { Info, ShieldCheck } from "lucide-react"
import shipMark from "../assets/ship-mark.png"

// The header shows the detailed ship at 40 px, where its silhouette still reads.
// Windows icon frames at 48 px and below use the simplified small-frame ship, and
// the About dialog gives the artwork a surface where it can breathe.
export function AboutDialog() {
  return (
    <Dialog>
      <DialogTrigger className="btn btn-sm" aria-label="About TOpSide">
        <Info size={15} aria-hidden="true" />
        About
      </DialogTrigger>
      <DialogBackdrop />
      <DialogContent className="about-dialog">
        <img
          className="about-mark"
          src={shipMark}
          alt=""
          width={128}
          height={128}
        />
        <div className="about-text">
          <DialogTitle>TOpSide</DialogTitle>
          <DialogDescription>
            Version {__APP_VERSION__} · Windows 11 companion
          </DialogDescription>
        </div>
        <p className="about-copy">
          Explains what is happening on this PC, shows the exact change before it
          is made, and keeps a history you can undo.
        </p>
        <p className="about-local">
          <ShieldCheck size={15} aria-hidden="true" />
          Everything stays on this computer.
        </p>
        <footer>
          <DialogClose className="btn">Close</DialogClose>
        </footer>
      </DialogContent>
    </Dialog>
  )
}
