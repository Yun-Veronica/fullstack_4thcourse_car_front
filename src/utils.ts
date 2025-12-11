import type{ Car } from "./types";

/**
 * Преобразует car из формы (возможно camelCase, значения строковые)
 * в payload, который ожидает FastAPI (snake_case, числовые поля).
 */
export function normalizeCarForApi(car: Partial<Car>) {
  return {
    brand: car.brand ?? "",
    model: car.model ?? "",
    color: car.color ?? "",
    // поддерживаем оба варианта названий поля
    registration_number:
      (car as any).registration_number ??
      (car as any).registrationNumber ??
      "",
    model_year: Number(
      (car as any).model_year ??
        (car as any).modelYear ??
        (car as any).modelYearString ??
        0
    ),
    price: Number((car as any).price ?? (car as any).priceString ?? 0),
  };
}
