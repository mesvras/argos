import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";
import { axe } from "vitest-axe";

import { ClinicalAlert } from "@/components/clinical/clinical-alert";
import { PatientStoryboard } from "@/components/clinical/patient-storyboard";
import { RefractionGrid, type RefractionGridValue } from "@/components/clinical/refraction-grid";
import { ResultValue } from "@/components/clinical/result-value";
import { StatusBadge } from "@/components/clinical/status-badge";
import { VisualAcuity } from "@/components/clinical/visual-acuity";
import { ClinicSettingsProvider } from "@/lib/clinic-settings";

const M = "−";

const emptyRow = { sphere: null, cylinder: null, axis: null, addition: null, dnp: null, height: null, acuity: null };

const canonical: RefractionGridValue = {
  OD: { ...emptyRow, sphere: -1, cylinder: -0.5, axis: 90, addition: 2 },
  OE: { ...emptyRow, sphere: 0, cylinder: null, axis: null, addition: 2 },
};

describe("StatusBadge", () => {
  test("mostra rótulo e ícone, não só cor", () => {
    const { container } = render(<StatusBadge domain="appointment" status="completed" />);
    expect(screen.getByText("Concluída")).toBeInTheDocument();
    expect(container.querySelector("svg")).not.toBeNull();
  });

  test("status desconhecido não quebra", () => {
    render(<StatusBadge domain="document" status="archived" />);
    expect(screen.getByText("Desconhecido")).toBeInTheDocument();
  });
});

describe("ClinicalAlert", () => {
  test("crítico interrompe leitores de tela; os demais não", () => {
    render(
      <>
        <ClinicalAlert level="critical" title="Alergia a tropicamida" />
        <ClinicalAlert level="caution" title="Gestante" />
      </>
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Alerta crítico: Alergia a tropicamida");
    expect(screen.getByRole("status")).toHaveTextContent("Atenção: Gestante");
  });

  test("sem violações de acessibilidade", async () => {
    const { container } = render(<ClinicalAlert level="info" title="Retorno agendado">Em 30 dias</ClinicalAlert>);
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe("ResultValue", () => {
  const range = { min: 10, max: 21 };

  test("normal mostra valor e referência", () => {
    const { container } = render(<ResultValue value={16} unit="mmHg" range={range} />);
    expect(container).toHaveTextContent("16 mmHg");
    expect(container).not.toHaveTextContent(/Alto|Baixo/);
    expect(screen.getByText("(ref. 10–21)")).toBeInTheDocument();
  });

  test("anormal tem seta e palavra, não só cor", () => {
    const { container } = render(<ResultValue value={24} unit="mmHg" range={range} />);
    expect(container).toHaveTextContent("↑ Alto");
    expect(container.querySelector("[data-assessment=high]")).not.toBeNull();
  });

  test("crítico usa o nível clínico", () => {
    const { container } = render(<ResultValue value={32} unit="mmHg" range={range} critical={{ max: 30 }} />);
    expect(container).toHaveTextContent("↑ Crítico");
    expect(container.querySelector("[data-assessment=critical]")).not.toBeNull();
  });
});

describe("VisualAcuity", () => {
  test("segue a notação da clínica", () => {
    render(
      <ClinicSettingsProvider settings={{ acuityNotation: "decimal" }}>
        <VisualAcuity eye="OD" distance="longe" correction="cc" value={25} />
      </ClinicSettingsProvider>
    );
    expect(screen.getByText("0,8")).toBeInTheDocument();
    expect(screen.getByText("OD · Longe · Com correção")).toBeInTheDocument();
  });
});

describe("RefractionGrid (leitura)", () => {
  test("OD acima de OE e formatação clínica", () => {
    render(<RefractionGrid mode="view" value={canonical} />);
    const rows = screen.getAllByRole("row").slice(1);
    expect(rows[0]).toHaveTextContent(`OD${M}1,00${M}0,5090°+2,00`);
    expect(rows[1]).toHaveTextContent("OEPlano+2,00");
    expect(screen.getByText("Cilindro negativo")).toBeInTheDocument();
  });

  test("exibe na convenção positiva quando a clínica usa", () => {
    render(
      <ClinicSettingsProvider settings={{ cylinderConvention: "plus" }}>
        <RefractionGrid mode="view" value={canonical} />
      </ClinicSettingsProvider>
    );
    expect(screen.getAllByRole("row")[1]).toHaveTextContent(`OD${M}1,50+0,50180°+2,00`);
    expect(screen.getByText("Cilindro positivo")).toBeInTheDocument();
  });

  test("colunas opcionais", () => {
    const value = { ...canonical, OD: { ...canonical.OD, dnp: 31.5, height: 18, acuity: 20 as const } };
    render(<RefractionGrid mode="view" value={value} columns={["sphere", "dnp", "height", "acuity"]} />);
    expect(screen.getAllByRole("row")[1]).toHaveTextContent(`OD${M}1,0031,5 mm18,0 mm20/20`);
  });

  test("sem violações de acessibilidade", async () => {
    const { container } = render(<RefractionGrid mode="view" value={canonical} />);
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe("RefractionGrid (edição)", () => {
  function setup(settings?: { cylinderConvention: "minus" | "plus" }) {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(
      <ClinicSettingsProvider settings={settings}>
        <RefractionGrid mode="edit" onChange={onChange} />
      </ClinicSettingsProvider>
    );
    return { onChange, user, field: (name: string) => screen.getByRole("textbox", { name }) };
  }

  test("Tab percorre a linha OD e depois a OE", async () => {
    const { user, field } = setup();
    await user.click(field("OD esfera"));
    const order = ["OD cilindro", "OD eixo", "OD adição", "OE esfera", "OE cilindro"];
    for (const name of order) {
      await user.tab();
      expect(field(name)).toHaveFocus();
    }
  });

  test("hífen vira sinal tipográfico e zero vira Plano", async () => {
    const { user, field } = setup();
    await user.type(field("OD esfera"), "-1,5");
    await user.tab();
    expect(field("OD esfera")).toHaveValue(`${M}1,50`);
    await user.type(field("OE esfera"), "0");
    await user.tab();
    expect(field("OE esfera")).toHaveValue("Plano");
  });

  test("clínica em cilindro positivo entrega forma canônica negativa", async () => {
    const { user, field, onChange } = setup({ cylinderConvention: "plus" });
    await user.type(field("OD esfera"), "-1,5");
    await user.type(field("OD cilindro"), "+0,5");
    await user.type(field("OD eixo"), "180");
    await user.tab();
    const [value, meta] = onChange.mock.calls.at(-1)!;
    expect(value.OD).toMatchObject({ sphere: -1, cylinder: -0.5, axis: 90 });
    expect(meta.valid).toBe(true);
    expect(field("OD cilindro")).toHaveValue("+0,50");
  });

  test("cilindro sem eixo invalida e o erro fica ligado ao campo", async () => {
    const { user, field, onChange } = setup();
    await user.type(field("OD cilindro"), "-0,75");
    await user.tab();
    expect(onChange.mock.calls.at(-1)![1].valid).toBe(false);
    const axis = field("OD eixo");
    expect(axis).toHaveAttribute("aria-invalid", "true");
    const describedBy = axis.getAttribute("aria-describedby")!;
    expect(document.getElementById(describedBy)).toHaveTextContent("OD eixo: Informe o eixo do cilindro");
  });

  test("valor fora do passo é erro de digitação", async () => {
    const { user, field } = setup();
    await user.type(field("OD esfera"), "1,3");
    await user.tab();
    expect(field("OD esfera")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByText("OD esfera: Use passos de 0,25")).toBeInTheDocument();
  });

  async function typeRow(user: ReturnType<typeof userEvent.setup>, field: (n: string) => HTMLElement, eye: string, values: [string, string, string]) {
    await user.type(field(`${eye} esfera`), values[0]);
    await user.type(field(`${eye} cilindro`), values[1]);
    await user.type(field(`${eye} eixo`), values[2]);
    await user.tab();
  }

  test("cilindro na convenção oposta é erro até transpor", async () => {
    const { user, field, onChange } = setup();
    await typeRow(user, field, "OD", ["-1,5", "+0,5", "180"]);
    expect(field("OD cilindro")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByText(/OD cilindro: Cilindro positivo: a clínica usa cilindro negativo/)).toBeInTheDocument();
    expect(onChange.mock.calls.at(-1)![1].valid).toBe(false);
  });

  test("transpor converte só a linha externa, avisa e libera a emissão", async () => {
    const { user, field, onChange } = setup();
    await typeRow(user, field, "OD", ["-1,5", "+0,5", "180"]);
    await typeRow(user, field, "OE", ["-1", "-0,75", "90"]);
    const before = onChange.mock.calls.at(-1)![0];
    await user.click(screen.getByRole("button", { name: "Transpor OD de cilindro positivo" }));
    expect(field("OD esfera")).toHaveValue(`${M}1,00`);
    expect(field("OD cilindro")).toHaveValue(`${M}0,50`);
    expect(field("OD eixo")).toHaveValue("90°");
    expect(field("OE cilindro")).toHaveValue(`${M}0,75`);
    expect(field("OE eixo")).toHaveValue("90°");
    expect(screen.getByRole("status")).toHaveTextContent("Valores transpostos de cilindro positivo");
    const [after, meta] = onChange.mock.calls.at(-1)!;
    expect(meta).toEqual({ valid: true, transposedFrom: "plus" });
    expect(after).toEqual(before);
  });

  test("desfazer devolve o texto digitado e limpa o aviso", async () => {
    const { user, field, onChange } = setup();
    await typeRow(user, field, "OD", ["-1,5", "+0,5", "180"]);
    await user.click(screen.getByRole("button", { name: /Transpor/ }));
    await user.click(screen.getByRole("button", { name: "Desfazer transposição" }));
    expect(field("OD esfera")).toHaveValue(`${M}1,50`);
    expect(field("OD cilindro")).toHaveValue("+0,50");
    expect(field("OD eixo")).toHaveValue("180°");
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
    expect(onChange.mock.calls.at(-1)![1]).toEqual({ valid: false, transposedFrom: null });
  });

  test("Transpor fica desabilitado sem cilindro na convenção oposta", async () => {
    const { user, field } = setup();
    await typeRow(user, field, "OD", ["-1", "-0,5", "90"]);
    expect(screen.getByRole("button", { name: /Transpor/ })).toBeDisabled();
  });

  test("clínica positiva transpõe receita externa negativa", async () => {
    const { user, field, onChange } = setup({ cylinderConvention: "plus" });
    await typeRow(user, field, "OD", ["-1", "-0,5", "90"]);
    await user.click(screen.getByRole("button", { name: "Transpor OD de cilindro negativo" }));
    expect(field("OD esfera")).toHaveValue(`${M}1,50`);
    expect(field("OD cilindro")).toHaveValue("+0,50");
    expect(field("OD eixo")).toHaveValue("180°");
    const [value, meta] = onChange.mock.calls.at(-1)!;
    expect(value.OD).toMatchObject({ sphere: -1, cylinder: -0.5, axis: 90 });
    expect(meta).toEqual({ valid: true, transposedFrom: "minus" });
  });

  test("editar depois de transpor remove a opção de desfazer", async () => {
    const { user, field } = setup();
    await typeRow(user, field, "OD", ["-1,5", "+0,5", "180"]);
    await user.click(screen.getByRole("button", { name: /Transpor/ }));
    await user.clear(field("OD esfera"));
    await user.type(field("OD esfera"), "-2");
    await user.tab();
    expect(screen.queryByRole("button", { name: "Desfazer transposição" })).not.toBeInTheDocument();
  });

  test("Enter confirma e formata o campo", async () => {
    const { user, field } = setup();
    await user.type(field("OD eixo"), "0{Enter}");
    expect(field("OD eixo")).toHaveValue("180°");
  });

  test("valor inválido não é emitido como o valor anterior", async () => {
    const { user, field, onChange } = setup();
    await user.type(field("OD esfera"), "-1");
    await user.tab();
    await user.clear(field("OD esfera"));
    await user.type(field("OD esfera"), "abc");
    await user.tab();
    const [value, meta] = onChange.mock.calls.at(-1)!;
    expect(value.OD.sphere).toBeNull();
    expect(meta.valid).toBe(false);
  });

  test("defaultValue inválido mostra o erro desde a montagem", () => {
    render(
      <RefractionGrid
        mode="edit"
        defaultValue={{ OD: { ...emptyRow, sphere: -1, cylinder: -0.5 }, OE: emptyRow }}
      />
    );
    expect(screen.getByText("OD eixo: Informe o eixo do cilindro")).toBeInTheDocument();
  });

  test("sem violações de acessibilidade com erro e aviso", async () => {
    const { user, field } = setup();
    await typeRow(user, field, "OD", ["-1,5", "+0,5", "180"]);
    await user.type(field("OE cilindro"), "-1");
    await user.tab();
    await user.click(screen.getByRole("button", { name: /Transpor/ }));
    expect(await axe(document.body, { rules: { region: { enabled: false } } })).toHaveNoViolations();
  });

  test("sem violações de acessibilidade", async () => {
    const { container } = render(<RefractionGrid mode="edit" />);
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe("PatientStoryboard", () => {
  const patient = { legalName: "Maria Silva", socialName: "Mia", age: 34, sex: "Feminino", recordNumber: "0001-OIl" };

  test("nome social em destaque e de registro abaixo", () => {
    render(<PatientStoryboard patient={patient} allergies={[]} />);
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("Mia");
    expect(screen.getByText("Maria Silva")).toBeInTheDocument();
  });

  test("nenhuma alergia é diferente de não informado", () => {
    const { rerender } = render(<PatientStoryboard patient={patient} allergies={[]} />);
    expect(screen.getByText("Nenhuma alergia conhecida")).toBeInTheDocument();
    rerender(<PatientStoryboard patient={patient} allergies={null} />);
    expect(screen.getByText("Alergias: não informado")).toBeInTheDocument();
  });

  test("lista alergias e a última refração na convenção da clínica", () => {
    render(
      <PatientStoryboard
        patient={patient}
        allergies={["Tropicamida"]}
        lastRefraction={{ OD: canonical.OD, OE: canonical.OE }}
        lastExamDate="2026-03-01"
      />
    );
    const aside = screen.getByRole("complementary", { name: "Resumo do paciente" });
    expect(within(aside).getByText("Tropicamida")).toBeInTheDocument();
    expect(aside).toHaveTextContent(`OD${M}1,00 ${M}0,50 × 90° Ad +2,00`);
    expect(aside).toHaveTextContent("Último exame: 01/03/2026");
  });

  test("sem violações de acessibilidade", async () => {
    const { container } = render(
      <PatientStoryboard patient={patient} allergies={["Tropicamida"]} alerts={[{ id: "1", text: "Gestante" }]} />
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
