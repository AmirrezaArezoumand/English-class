"use client";

import { type ReactNode, startTransition, useActionState } from "react";

type Props = {
  action: (message: string, form: FormData) => Promise<string>;
  submit: string;
  className?: string;
  children: ReactNode;
};

/** A form that shows the server's answer and keeps what was typed. */
export function ActionForm({ action, submit, className = "card space-y-4 p-5", children }: Props) {
  const [message, dispatch, pending] = useActionState(action, "");
  return (
    <form
      className={className}
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => dispatch(data));
      }}
    >
      {children}
      <button className="btn btn-primary" disabled={pending}>{submit}</button>
      <p role="status" className="text-sm font-bold">{message}</p>
    </form>
  );
}
