import { cn } from "@/lib/utils";

const DengueLogo = ({ className, ...props }: React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={cn("lucide lucide-bug", className)}
    {...props}
  >
    <path d="M14 12v0a2 2 0 0 1-2 2v0a2 2 0 0 1-2-2v0a2 2 0 0 1 2-2v0a2 2 0 0 1 2 2Z" />
    <path d="M18.8 14.2A4.5 4.5 0 0 0 21 11.5a4.5 4.5 0 0 0-6-4.2" />
    <path d="M5.2 14.2A4.5 4.5 0 0 1 3 11.5a4.5 4.5 0 0 1 6-4.2" />
    <path d="M12 20v-4" />
    <path d="m7 16-2-2" />
    <path d="m17 16 2-2" />
    <path d="m12 8 0-6" />
    <path d="m7 4-2-2" />
    <path d="m17 4 2-2" />
  </svg>
);

export default DengueLogo;
