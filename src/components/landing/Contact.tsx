import { config } from "@/lib/config";
import { DemoButton, LoginButton } from "@/components/ui/LoginButton";
import { Logo } from "@/components/ui/Logo";

export function Contact() {
  return (
    <section id="contact" className="scroll-mt-20 px-5 pb-20">
      <div className="mx-auto max-w-7xl overflow-hidden rounded-2xl bg-brand-700 px-6 py-14 text-white sm:px-12">
        <div className="grid items-center gap-8 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">See where your ERPNext stands on DPDP</h2>
            <p className="mt-3 max-w-xl text-brand-100">
              Already have ComplyNXT on your site? Log in with your ERPNext user. New to it? Explore the demo, or talk to your ERPNext partner about
              adding it.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 lg:justify-end">
            <LoginButton className="btn bg-white text-brand-700 hover:bg-brand-50" />
            <DemoButton className="btn border border-white/40 text-white hover:bg-white/10" />
            {config.contactEmail && (
              <a className="btn border border-white/40 text-white hover:bg-white/10" href={`mailto:${config.contactEmail}?subject=ComplyNXT`}>
                Email us
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-line bg-canvas">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 py-10 sm:flex-row sm:items-start sm:justify-between">
        <div className="max-w-md">
          <Logo />
          <p className="mt-3 text-xs text-ink-500">
            ComplyNXT is a self-check and record-keeping tool for the Digital Personal Data Protection Act, 2023. It is not legal advice and
            not a certificate of compliance.
          </p>
        </div>
        <div className="text-sm text-ink-500">
          <div>© MicroNXT</div>
          {config.contactEmail && (
            <a className="mt-1 block hover:text-brand-600" href={`mailto:${config.contactEmail}`}>
              {config.contactEmail}
            </a>
          )}
        </div>
      </div>
    </footer>
  );
}
