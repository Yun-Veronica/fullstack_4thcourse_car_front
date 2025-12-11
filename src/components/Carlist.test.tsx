// src/components/Carlist.test.tsx
import { describe, test, expect, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Carlist from "./Carlist";
import * as carapi from "../api/carapi";

// тестовый QueryClient (без retry, чтобы тесты не висели при ошибках)
const createTestQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={createTestQueryClient()}>
    {children}
  </QueryClientProvider>
);

const mockCars = [
  {
    id: 1,
    brand: "Ford",
    model: "Mustang",
    color: "Red",
    registration_number: "ADF-1121",
    model_year: 2023,
    price: 59000,
  },
];

// Мокаем getCars, чтобы тесты были быстрые и стабильные.
// Вариант 1: интеграционные тесты с реальным бэком — не мокать.
describe("Carlist tests", () => {
  test("component renders Loading state", () => {
    // временно замокаем getCars, пока проверяем Loading
    const spy = vi.spyOn(carapi, "getCars").mockImplementation(() => new Promise(() => {}));
    render(<Carlist />, { wrapper });
    expect(screen.getByText(/Loading/i)).toBeInTheDocument();
    spy.mockRestore();
  });

  test("Cars are fetched and shown", async () => {
    // мок успешного ответа
    vi.spyOn(carapi, "getCars").mockResolvedValueOnce(mockCars as any);

    render(<Carlist />, { wrapper });

    // ждём пока появится кнопка New Car (сигнал, что загрузка завершилась)
    await waitFor(() => screen.getByText(/New Car/i));

    // проверяем что Ford отображается
    expect(screen.getByText(/Ford/i)).toBeInTheDocument();

    // восстановим мок (не обязательно — тесты в отдельном процессе)
    (carapi.getCars as any).mockRestore?.();
  });

  test("Open new car modal", async () => {
    vi.spyOn(carapi, "getCars").mockResolvedValueOnce(mockCars as any);

    render(<Carlist />, { wrapper });

    await waitFor(() => screen.getByText(/New Car/i));

    // клик по кнопке New Car
    await userEvent.click(screen.getByText(/New Car/i));

    // проверяем, что в модальном окне есть Save
    expect(screen.getByRole("button", { name: /Save/i })).toBeInTheDocument();

    (carapi.getCars as any).mockRestore?.();
  });
});
