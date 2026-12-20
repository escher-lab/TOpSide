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
import shipMark from "../assets/ship.svg"

// The header and About dialog show the actual old-world ship from the TOpSide
// card on hardenburgh.me. Windows icon frames at 48 px and below use the
// simplified small-frame master; larger frames use the detailed one.
export function AboutDialog() {
  return (
    <Dialog>
      <DialogTrigger className="btn btn-contrast" aria-label="About TOpSide">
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
