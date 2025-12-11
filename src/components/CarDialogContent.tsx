// src/components/CarDialogContent.tsx
import DialogContent from "@mui/material/DialogContent";
import TextField from "@mui/material/TextField";
import Stack from "@mui/material/Stack";
import type { Car } from "../types.ts";

type DialogFormProps = {
  car: Partial<Car>;
  handleChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
};

function CarDialogContent({ car, handleChange }: DialogFormProps) {
  return (
    <DialogContent>
      <Stack spacing={2} mt={1}>
        <TextField
          label="Brand"
          name="brand"
          value={car.brand ?? ""}
          onChange={handleChange}
          fullWidth
        />
        <TextField
          label="Model"
          name="model"
          value={car.model ?? ""}
          onChange={handleChange}
          fullWidth
        />
        <TextField
          label="Color"
          name="color"
          value={car.color ?? ""}
          onChange={handleChange}
          fullWidth
        />
        <TextField
          label="Year"
          name="modelYear"
          type="number"
          value={car.modelYear ?? (car as any).model_year ?? ""}
          onChange={handleChange}
          fullWidth
        />
        <TextField
          label="Reg.nr."
          name="registrationNumber"
          value={
            (car as any).registrationNumber ??
            (car as any).registration_number ??
            ""
          }
          onChange={handleChange}
          fullWidth
        />
        <TextField
          label="Price"
          name="price"
          type="number"
          value={car.price ?? ""}
          onChange={handleChange}
          fullWidth
        />
      </Stack>
    </DialogContent>
  );
}

export default CarDialogContent;
