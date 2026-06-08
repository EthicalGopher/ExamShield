import { Construction } from "lucide-react";
const ComingSoon = ({ title }: { title: string }) => (
  <div className="flex items-center justify-center h-full text-on-surface-variant">
    <div className="text-center">
      <Construction className="text-border mb-4 opacity-20" size={18} />
      <h2 className="font-headline-md text-2xl text-on-surface mb-2">
        {title} Module
      </h2>
      <p className="font-label-md text-on-surface-variant uppercase tracking-widest text-xs">
        Coming Soon
      </p>
    </div>
  </div>
);

export default ComingSoon;
