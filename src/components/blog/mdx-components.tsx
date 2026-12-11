// anything added here can be used by name inside a post
import type { MDXComponents } from "mdx/types";
import { CodeBlock } from "./CodeBlock";

function heading(Tag: "h2" | "h3" | "h4") {
  return function Heading({ children, id }: React.ComponentProps<"h2">) {
    return (
      <Tag id={id}>
        <a href={`#${id}`} className="anchor">
          {children}
        </a>
      </Tag>
    );
  };
}

function Callout({ children }: { children: React.ReactNode }) {
  return <aside className="callout">{children}</aside>;
}

export const mdxComponents: MDXComponents = {
  h2: heading("h2"),
  h3: heading("h3"),
  h4: heading("h4"),
  pre: CodeBlock,
  a: ({ href = "", ...props }) => (
    <a
      href={href}
      {...(href.startsWith("http") && { target: "_blank", rel: "noopener" })}
      {...props}
    />
  ),
  // eslint-disable-next-line @next/next/no-img-element
  img: (props) => <img loading="lazy" alt="" {...props} />,
  table: (props) => (
    <div className="table-wrap">
      <table {...props} />
    </div>
  ),
  Callout,
};
