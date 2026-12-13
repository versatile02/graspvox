import { useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Copy,
  Github,
  Globe,
  Linkedin,
  Mail,
  Send,
} from 'lucide-react';
import { useGraspvox } from '../context/GraspvoxContext.jsx';

const CREATOR_LINKS = {
  email: 'hello.graspvox@gmail.com', // Replace with your dedicated public project email, or leave "" to hide the Email card
  github: 'https://github.com/versatile02',
  linkedin: 'https://linkedin.com/in/YOUR_LINKEDIN_USERNAME',
  portfolio: 'https://YOUR_PORTFOLIO_URL',
};

export function ContactPage() {
  const { setToastMsg } = useGraspvox();
  const [copied, setCopied] = useState(false);

  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [message, setMessage] = useState('');

  const hasEmail = Boolean(CREATOR_LINKS.email && CREATOR_LINKS.email.trim());

  const handleCopyEmail = async () => {
    if (!hasEmail) return;
    try {
      await navigator.clipboard.writeText(CREATOR_LINKS.email);
      setCopied(true);
      setToastMsg('Copied!');
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setToastMsg('Could not copy email to clipboard.');
    }
  };

  const handleSendNote = (e) => {
    e.preventDefault();
    if (!hasEmail) return;
    const subject = encodeURIComponent(
      `[Graspvox] Note from ${senderName.trim() || 'a visitor'}`
    );
    const body = encodeURIComponent(
      `Name: ${senderName.trim()}\nEmail: ${senderEmail.trim()}\n\n${message.trim()}`
    );
    window.location.href = `mailto:${CREATOR_LINKS.email}?subject=${subject}&body=${body}`;
  };

  const socialCards = [
    {
      id: 'github',
      title: 'GitHub',
      subtitle: 'View code & open-source projects',
      href: CREATOR_LINKS.github,
      icon: Github,
    },
    {
      id: 'linkedin',
      title: 'LinkedIn',
      subtitle: 'Connect for opportunities & collaborations',
      href: CREATOR_LINKS.linkedin,
      icon: Linkedin,
    },
    {
      id: 'portfolio',
      title: 'Portfolio / Resume',
      subtitle: 'Explore my other projects',
      href: CREATOR_LINKS.portfolio,
      icon: Globe,
    },
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <header className="space-y-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#15803D] dark:text-[#34D399]">
          About & Contact
        </span>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#141A16] dark:text-[#E6ECE8]">
          Built for calm, deliberate prep
        </h1>
      </header>

      {/* Section 1: Creator Intro Card */}
      <section className="rounded-xl border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] p-6 sm:p-7 space-y-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-[#ECFDF5] dark:bg-[#112419] border border-[#BBF7D0] dark:border-[#1E3A2B] flex items-center justify-center text-lg font-bold text-[#15803D] dark:text-[#34D399] shrink-0">
            A
          </div>
          <div className="min-w-0">
            <h2 className="text-lg sm:text-xl font-semibold text-[#141A16] dark:text-[#E6ECE8]">
              Arham
            </h2>
            <p className="text-xs sm:text-sm text-[#526056] dark:text-[#96A59B] mt-0.5">
              Full-Stack & Java Backend Developer · Creator of Graspvox
            </p>
          </div>
        </div>

        <p className="text-sm sm:text-[15px] leading-[1.7] text-[#526056] dark:text-[#96A59B]">
          I built Graspvox to give developers a calm, structured, zero-fluff way to master
          engineering fundamentals from scratch and speak with clarity in technical interviews—moving
          from understanding a concept deeply to explaining it out loud in under a minute.
        </p>
      </section>

      {/* Section 2: Connect & Relevant Links */}
      <section className="space-y-3.5">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-[#526056] dark:text-[#96A59B]">
          Connect
        </h2>

        <div
          className={`grid grid-cols-1 gap-4 ${
            hasEmail ? 'sm:grid-cols-2' : 'sm:grid-cols-3'
          }`}
        >
          {hasEmail && (
            <div className="rounded-xl border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] p-5 hover:border-[#15803D] transition-colors flex flex-col justify-between gap-4">
              <a
                href={`mailto:${CREATOR_LINKS.email}`}
                className="flex items-start justify-between gap-3 group"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-[#ECFDF5] dark:bg-[#112419] border border-[#BBF7D0] dark:border-[#1E3A2B] flex items-center justify-center text-[#15803D] dark:text-[#34D399] shrink-0">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-[#141A16] dark:text-[#E6ECE8] group-hover:text-[#15803D] dark:group-hover:text-[#34D399] transition-colors">
                      Email
                    </h3>
                    <p className="text-xs text-[#526056] dark:text-[#96A59B] mt-0.5 truncate">
                      {CREATOR_LINKS.email}
                    </p>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-[#526056] group-hover:text-[#15803D] shrink-0" />
              </a>

              <button
                type="button"
                onClick={handleCopyEmail}
                className="min-h-[44px] w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-[#E4E9E5] dark:border-[#222C26] bg-[#FAFBF9] dark:bg-[#0B0F0D] text-xs font-medium text-[#141A16] dark:text-[#E6ECE8] hover:border-[#15803D] hover:text-[#15803D] dark:hover:text-[#34D399] transition-colors cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#15803D] dark:text-[#34D399]" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Email</span>
                  </>
                )}
              </button>
            </div>
          )}

          {socialCards.map((card) => {
            const Icon = card.icon;
            return (
              <a
                key={card.id}
                href={card.href}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[104px] rounded-xl border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] p-5 hover:border-[#15803D] transition-colors flex items-start justify-between gap-3 group"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-[#ECFDF5] dark:bg-[#112419] border border-[#BBF7D0] dark:border-[#1E3A2B] flex items-center justify-center text-[#15803D] dark:text-[#34D399] shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-[#141A16] dark:text-[#E6ECE8] group-hover:text-[#15803D] dark:group-hover:text-[#34D399] transition-colors">
                      {card.title}
                    </h3>
                    <p className="text-xs text-[#526056] dark:text-[#96A59B] mt-1 leading-[1.5]">
                      {card.subtitle}
                    </p>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-[#526056] group-hover:text-[#15803D] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
              </a>
            );
          })}
        </div>
      </section>

      {/* Section 3: Lightweight Quick Note Form */}
      {hasEmail && (
        <section className="rounded-xl border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] p-6 sm:p-7 space-y-4">
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-[#141A16] dark:text-[#E6ECE8]">
              Send a Quick Note
            </h2>
            <p className="text-xs text-[#526056] dark:text-[#96A59B]">
              Have feedback, a topic suggestion, or want to connect? Opens directly in your mail
              app.
            </p>
          </div>

          <form onSubmit={handleSendNote} className="space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-medium text-[#526056] dark:text-[#96A59B] mb-1">
                  Your Name
                </label>
                <input
                  type="text"
                  required
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="Alex Sharma"
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-lg text-sm bg-[#FAFBF9] dark:bg-[#0B0F0D] border border-[#E4E9E5] dark:border-[#222C26] text-[#141A16] dark:text-[#E6ECE8] focus:outline-none focus:ring-2 focus:ring-[#15803D]/25 focus:border-[#15803D]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#526056] dark:text-[#96A59B] mb-1">
                  Your Email
                </label>
                <input
                  type="email"
                  required
                  value={senderEmail}
                  onChange={(e) => setSenderEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-lg text-sm bg-[#FAFBF9] dark:bg-[#0B0F0D] border border-[#E4E9E5] dark:border-[#222C26] text-[#141A16] dark:text-[#E6ECE8] focus:outline-none focus:ring-2 focus:ring-[#15803D]/25 focus:border-[#15803D]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#526056] dark:text-[#96A59B] mb-1">
                Message
              </label>
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share feedback on Graspvox or say hello..."
                className="w-full px-3.5 py-2.5 rounded-lg text-sm bg-[#FAFBF9] dark:bg-[#0B0F0D] border border-[#E4E9E5] dark:border-[#222C26] text-[#141A16] dark:text-[#E6ECE8] focus:outline-none focus:ring-2 focus:ring-[#15803D]/25 focus:border-[#15803D] resize-y"
              />
            </div>

            <button
              type="submit"
              className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-xs sm:text-sm font-medium transition-colors cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Send Message</span>
            </button>
          </form>
        </section>
      )}
    </div>
  );
}
