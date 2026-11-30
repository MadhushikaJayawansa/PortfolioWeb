import { useState, type FormEvent } from "react";
import { SectionWrapper } from "@/components/common/SectionWrapper";
import { Button } from "@/components/ui/button";
import { env } from "@/config/env";

type SubmitStatus = "idle" | "sending" | "sent" | "error";

export function ContactSection() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<SubmitStatus>("idle");
  const [feedback, setFeedback] = useState("");

  const githubUrl = env.isConfigured
    ? `https://github.com/${env.github.username}`
    : "";

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;

    const endpoint = env.owner.contactFormEndpoint;

    // Fallback to mailto: if no form endpoint is configured in .env
    if (!endpoint) {
      const targetEmail = env.owner.email || "";
      const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
      const body = encodeURIComponent(
        `Name: ${name}\nEmail: ${email}\n\n${message}`,
      );
      window.location.href = `mailto:${targetEmail}?subject=${subject}&body=${body}`;
      setStatus("sent");
      setFeedback("Opening your email client...");
      return;
    }

    setStatus("sending");
    setFeedback("");
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ name, email, message }),
      });

      if (!res.ok) {
        throw new Error("Failed to send message.");
      }

      setStatus("sent");
      setFeedback("Message sent successfully.");
      setName("");
      setEmail("");
      setMessage("");
    } catch {
      setStatus("error");
      setFeedback(
        "Could not send message. Please try emailing directly below.",
      );
    }
  };

  return (
    <SectionWrapper
      id="contact"
      eyebrow="04 / Connect"
      title="Contact"
      subtitle="Send a message directly or connect via social links."
    >
      <div className="grid gap-8 border-t border-border pt-6 lg:grid-cols-12">
        <form onSubmit={handleSubmit} className="space-y-4 lg:col-span-7">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="contact-name"
                className="font-mono text-xs text-muted-foreground"
              >
                Name
              </label>
              <input
                id="contact-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="w-full border-b border-border bg-transparent py-2 text-sm outline-none transition-colors focus:border-primary"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="contact-email"
                className="font-mono text-xs text-muted-foreground"
              >
                Email
              </label>
              <input
                id="contact-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full border-b border-border bg-transparent py-2 text-sm outline-none transition-colors focus:border-primary"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="contact-message"
              className="font-mono text-xs text-muted-foreground"
            >
              Message
            </label>
            <textarea
              id="contact-message"
              required
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell me about the dataset, role, or project..."
              className="w-full resize-none border-b border-border bg-transparent py-2 text-sm outline-none transition-colors focus:border-primary"
            />
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Button type="submit" disabled={status === "sending"}>
              {status === "sending" ? "Sending..." : "Send Mail"}
            </Button>
            {feedback && (
              <span
                className={`font-mono text-xs ${
                  status === "error"
                    ? "text-red-500"
                    : "text-teal-600 dark:text-teal-400"
                }`}
              >
                {feedback}
              </span>
            )}
          </div>
        </form>

        <div className="flex flex-col justify-between gap-4 lg:col-span-5 lg:pl-8">
          <div className="space-y-3 text-sm">
            <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
              Direct Links
            </p>
            <div className="flex flex-col gap-2.5 font-medium">
              {env.owner.email && (
                <a
                  href={`mailto:${env.owner.email}`}
                  className="text-primary underline-offset-4 hover:underline"
                >
                  {env.owner.email}
                </a>
              )}
              {env.owner.linkedinUrl && (
                <a
                  href={env.owner.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                >
                  LinkedIn ↗
                </a>
              )}
              {env.owner.kaggleUrl && (
                <a
                  href={env.owner.kaggleUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                >
                  Kaggle ↗
                </a>
              )}
              {env.owner.tableauUrl && (
                <a
                  href={env.owner.tableauUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                >
                  Tableau Public ↗
                </a>
              )}
              {githubUrl && (
                <a
                  href={githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                >
                  GitHub ↗
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </SectionWrapper>
  );
}
