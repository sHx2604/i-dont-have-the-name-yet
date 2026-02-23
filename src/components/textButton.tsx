import { ButtonHTMLAttributes } from "react";
type Props = ButtonHTMLAttributes<HTMLButtonElement>;

export const TextButton = (props: Props) => {
  return (
    <button
      {...props}
      className={`px-24 py-8 text-white font-bold bg-cyan-700 hover:bg-cyan-600 active:bg-cyan-800 disabled:bg-slate-700 rounded-oval ${props.className}`}
    >
      {props.children}
    </button>
  );
};
