interface PageHeaderProps {
  title: string;
  text?: string;
  children?: React.ReactNode;
}

const PageHeader = ({ title, text, children }: PageHeaderProps) => (
  <header className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
    <div>
      <h1 className="text-[32px] font-bold leading-tight tracking-tight sm:text-[42px]">{title}</h1>
      {text && <p className="mt-1 max-w-prose text-soft sm:text-[17px]">{text}</p>}
    </div>
    {children}
  </header>
);

export default PageHeader;
