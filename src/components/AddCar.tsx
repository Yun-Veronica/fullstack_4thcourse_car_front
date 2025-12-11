// src/components/AddCar.tsx
import { useState } from "react";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogTitle from "@mui/material/DialogTitle";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { addCar } from "../api/carapi";
import type { Car } from "../types.ts";
import CarDialogContent from "./CarDialogContent";
import Box from "@mui/material/Box";

function AddCar() {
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
    mutationFn: (payload: Partial<Car>) => addCar(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["cars"] }),
    onError: (err) => console.error("AddCar error:", err),
  });

  const handleClickOpen = () => setOpen(true);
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
    mutation.mutate(car);
    setCar({
      brand: "",
      model: "",
      color: "",
      registrationNumber: "",
      modelYear: 0,
      price: 0,
    });
    handleClose();
  };

  return (
    <Box sx={{ margin: "16px 0" }}>
      <Button variant="outlined" onClick={handleClickOpen}>
        New Car
      </Button>

      <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
        <DialogTitle>New car</DialogTitle>

        <CarDialogContent car={car as Car} handleChange={handleChange} />

        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button onClick={handleSave} variant="contained">
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default AddCar;