import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Combobox } from "@/components/ui/combobox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

describe("Button", () => {
  test.each([
    ["primary", "bg-primary"],
    ["secondary", "bg-surface-sunken"],
    ["outline", "border-border-strong"],
    ["ghost", "hover:bg-surface-hover"],
    ["danger-outline", "text-danger-text"],
    ["danger", "bg-danger"],
  ] as const)("variante %s usa %s", (variant, token) => {
    render(<Button variant={variant}>Ação</Button>);
    expect(screen.getByRole("button")).toHaveClass(token);
  });

  test.each([
    ["compact", "h-control-compact"],
    ["default", "h-control"],
    ["comfortable", "h-control-comfortable"],
  ] as const)("tamanho %s usa %s", (size, token) => {
    render(<Button size={size}>Ação</Button>);
    expect(screen.getByRole("button")).toHaveClass(token);
  });

  test("className do consumidor substitui a altura", () => {
    render(<Button className="h-control-compact">Ação</Button>);
    const button = screen.getByRole("button");
    expect(button).toHaveClass("h-control-compact");
    expect(button).not.toHaveClass("h-control");
  });

  test("variante link não herda altura de controle", () => {
    render(<Button variant="link">Ver</Button>);
    const button = screen.getByRole("button");
    expect(button).toHaveClass("h-auto", "px-0");
    expect(button).not.toHaveClass("h-control");
  });

  test("disabled não dispara clique", async () => {
    const onClick = vi.fn();
    render(<Button disabled onClick={onClick}>Ação</Button>);
    await userEvent.click(screen.getByRole("button"));
    expect(onClick).not.toHaveBeenCalled();
  });
});

describe("Input", () => {
  test("usa fundo surface e altura de controle", () => {
    render(<Input aria-label="Nome" />);
    expect(screen.getByLabelText("Nome")).toHaveClass("bg-surface", "h-control");
  });
});

describe("Badge", () => {
  test("variante danger usa tokens suaves", () => {
    render(<Badge variant="danger">Cancelada</Badge>);
    expect(screen.getByText("Cancelada")).toHaveClass("bg-danger-subtle", "text-danger-subtle-fg");
  });
});

describe("Checkbox", () => {
  test("alterna com espaço pelo teclado", async () => {
    const user = userEvent.setup();
    render(<Checkbox aria-label="Lente de contato" />);
    const checkbox = screen.getByRole("checkbox");
    await user.tab();
    expect(checkbox).toHaveFocus();
    await user.keyboard(" ");
    expect(checkbox).toHaveAttribute("data-state", "checked");
  });
});

describe("Dialog", () => {
  function Example() {
    return (
      <Dialog>
        <DialogTrigger asChild>
          <Button>Abrir</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogTitle>Título</DialogTitle>
          <DialogDescription>Descrição</DialogDescription>
          <Button>Confirmar</Button>
        </DialogContent>
      </Dialog>
    );
  }

  test("prende o foco, fecha com Esc e devolve o foco ao gatilho", async () => {
    const user = userEvent.setup();
    render(<Example />);
    const trigger = screen.getByRole("button", { name: "Abrir" });
    await user.click(trigger);
    const dialog = screen.getByRole("dialog", { name: "Título" });
    expect(dialog).toContainElement(document.activeElement as HTMLElement);
    for (let i = 0; i < 4; i++) {
      await user.tab();
      expect(dialog).toContainElement(document.activeElement as HTMLElement);
    }
    expect(screen.getByRole("button", { name: "Fechar" })).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });
});

describe("Combobox", () => {
  const options = [
    { value: "p1", label: "Ana Souza" },
    { value: "p2", label: "Ana Souza" },
    { value: "p3", label: "Bruno Lima" },
  ];

  function Example({ onChange }: { onChange: (v: string) => void }) {
    return <Combobox aria-label="Paciente" options={options} onValueChange={onChange} />;
  }

  test("filtra, seleciona pelo teclado e fecha", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Example onChange={onChange} />);
    const trigger = screen.getByRole("combobox", { name: "Paciente" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).not.toHaveAttribute("aria-controls");
    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    await user.keyboard("bruno");
    expect(screen.queryAllByRole("option")).toHaveLength(1);
    await user.keyboard("{Enter}");
    expect(onChange).toHaveBeenCalledWith("p3");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  test("rótulos iguais continuam como opções distintas", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Example onChange={onChange} />);
    await user.click(screen.getByRole("combobox"));
    const items = screen.getAllByRole("option", { name: "Ana Souza" });
    expect(items).toHaveLength(2);
    await user.click(items[1]);
    expect(onChange).toHaveBeenCalledWith("p2");
  });

  test("fecha com Esc sem selecionar", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Example onChange={onChange} />);
    const trigger = screen.getByRole("combobox");
    await user.click(trigger);
    await user.keyboard("{Escape}");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(onChange).not.toHaveBeenCalled();
  });
});
