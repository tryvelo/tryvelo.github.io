import { motion } from "framer-motion";

/** Column highlight after a drop. Give it a new key to replay it. */
export default function Pulse() {
  return (
    <motion.div
      className="pointer-events-none absolute inset-0 rounded-2xl bg-(--accent)/20 ring-2 ring-(--accent)"
      initial={{ opacity: 1 }}
      animate={{ opacity: 0 }}
      transition={{ duration: 0.7 }}
    />
  );
}
