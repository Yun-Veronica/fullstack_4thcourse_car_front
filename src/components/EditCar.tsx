import { useState } from "react";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogTitle from "@mui/material/DialogTitle";
import IconButton from "@mui/material/IconButton";
import EditIcon from "@mui/icons-material/Edit";
import Tooltip from "@mui/material/Tooltip";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import CarDialogContent from "./CarDialogContent";
import type { Car, CarResponse, CarEntry } from "../types.ts";
import { updateCar } from "../api/carapi";

type CarSnakeCase = {
  registration_number?: string;
  model_year?: number;
};
type FullCarResponse = CarResponse & CarSnakeCase;

type FormProps = {
  cardata: FullCarResponse;
};

function EditCar({ cardata }: FormProps) {
  const [open, setOpen] = useState(false);
  const [car, setCar] = useState<Partial<Car>>({
    brand: "",
    model: "",
    color: "",
    registrationNumber: "",
    modelYear: 0,
    price: 0,
  });

  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (entry: CarEntry) => updateCar(entry),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["cars"] }),
    onError: (err) => console.error("EditCar error:", err),
  });

  const handleClickOpen = () => {
    setCar({
      brand: cardata.brand,
      model: cardata.model,
      color: cardata.color,
      // учитываем snake_case и camelCase
      registrationNumber:
        cardata.registration_number ?? (cardata as any).registrationNumber ?? "",
      modelYear: cardata.model_year ?? (cardata as any).modelYear ?? 0,
      price: cardata.price ?? 0,
    });
    setOpen(true);
  };

  const handleClose = () => setOpen(false);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setCar((prev) => ({
      ...prev,
      [name]:
        name === "modelYear" || name === "price"
          ? value === ""
            ? ""
            : Number(value)
          : value,
    }));
  };

  const handleSave = () => {
    const entry: CarEntry = { id: cardata.id as number, car: car as Car };
    mutation.mutate(entry);
    setOpen(false);
  };

  return (
    <>
      <Tooltip title="Edit car">
        <IconButton aria-label="edit" size="small" onClick={handleClickOpen}>
          <EditIcon fontSize="small" />
        </IconButton>
      </Tooltip>

      <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
        <DialogTitle>Edit car</DialogTitle>
        <CarDialogContent car={car as Car} handleChange={handleChange} />
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button onClick={handleSave} variant="contained">
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

export default EditCar;
