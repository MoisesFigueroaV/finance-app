import { CheckCircle2, Wallet } from "lucide-react";

type Props = {
  title: string;
  description: string;
  children: React.ReactNode;
};

const HIGHLIGHTS = [
  "See income, expenses and savings at a glance",
  "Import bank statements from CSV",
  "Organize spending by account and category",
];

export const AuthLayout = ({ title, description, children }: Props) => {
  return (
    <div className="grid min-h-screen flex-1 grid-cols-1 lg:grid-cols-2">
      <div className="flex flex-col items-center justify-center gap-8 px-4 py-12">
        <div className="space-y-2 text-center">
          <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
        {children}
      </div>
      <div className="relative hidden overflow-hidden bg-primary lg:flex lg:flex-col lg:justify-between lg:p-12 text-primary-foreground">
        <div
          aria-hidden
          className="absolute -right-32 -top-32 size-96 rounded-full bg-white/10 blur-3xl"
        />
        <div
          aria-hidden
          className="absolute -bottom-40 -left-20 size-96 rounded-full bg-black/10 blur-3xl"
        />
        <div className="relative flex items-center gap-2.5">
          <span className="flex size-9 items-center justify-center rounded-lg bg-white/15">
            <Wallet className="size-5" />
          </span>
          <span className="text-lg font-semibold">Finance</span>
        </div>
        <div className="relative space-y-6">
          <p className="max-w-md text-3xl font-semibold leading-tight tracking-tight">
            Take control of your money with a clear, simple overview.
          </p>
          <ul className="space-y-3">
            {HIGHLIGHTS.map((item) => (
              <li key={item} className="flex items-center gap-2 text-sm text-primary-foreground/85">
                <CheckCircle2 className="size-4" />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-xs text-primary-foreground/60">
          © {new Date().getFullYear()} Finance
        </p>
      </div>
    </div>
  );
};
