import { useState } from "react";
import {
  DataGrid,
  type GridColDef,
  type GridCellParams,
  GridToolbar,
} from "@mui/x-data-grid";
import Snackbar from "@mui/material/Snackbar";
import IconButton from "@mui/material/IconButton";
import DeleteIcon from "@mui/icons-material/Delete";
import Tooltip from "@mui/material/Tooltip";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getCars, deleteCar } from "../api/carapi";
import AddCar from "./AddCar";
import EditCar from "./EditCar";
import type { CarResponse } from "../types.ts";
import { Button, Stack } from "@mui/material";



type CarlistProps = {
  logOut?: () => void;
};

function Carlist({ logOut }: CarlistProps) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);

  const { data, error, isSuccess } = useQuery({
    queryKey: ["cars"],
    queryFn: getCars,
  });

  const { mutate } = useMutation({
    mutationFn: (id: number) => deleteCar(id),
    onSuccess: () => {
      setOpen(true);
      queryClient.invalidateQueries({ queryKey: ["cars"] });
    },
    onError: (err) => console.error("Delete error:", err),
  });

  const columns: GridColDef[] = [
    { field: "brand", headerName: "Brand", width: 200 },
    { field: "model", headerName: "Model", width: 200 },
    { field: "color", headerName: "Color", width: 200 },
    { field: "registration_number", headerName: "Reg.nr.", width: 150 },
    { field: "model_year", headerName: "Model Year", width: 150 },
    { field: "price", headerName: "Price", width: 150 },
    {
      field: "edit",
      headerName: "",
      width: 80,
      sortable: false,
      filterable: false,
      disableColumnMenu: true,
      renderCell: (params: GridCellParams<CarResponse>) => (
        <EditCar cardata={params.row as any} />
      ),
    },
    {
      field: "delete",
      headerName: "",
      width: 80,
      sortable: false,
      filterable: false,
      disableColumnMenu: true,
      renderCell: (params: GridCellParams<CarResponse>) => (
        <Tooltip title="Delete car">
          <IconButton
            aria-label="delete"
            size="small"
            onClick={() => {
              if (
                window.confirm(
                  `Are you sure you want to delete ${params.row.brand} ${params.row.model}?`
                )
              ) {
                // assume row has id
                mutate((params.row as any).id);
              }
            }}
          >
            <DeleteIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      ),
    },
  ];

  if (!isSuccess) {
    return <span>Loading...</span>;
  } else if (error) {
    return <span>Error when fetching cars...</span>;
  } else {
    const cars = data ?? [];
    return (
      <>
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          sx={{ mb: 2 }}
        >
          <AddCar />
          <div>
            <Button variant="outlined" color="error" onClick={logOut}>
              Log out
            </Button>
          </div>
        </Stack>

        <div style={{ height: 600, width: "100%" }}>
          <DataGrid
            rows={cars}
            columns={columns}
            disableRowSelectionOnClick={true}
            getRowId={(row) => (row as any).id}
            slots={{ toolbar: GridToolbar }}
          />
        </div>

        <Snackbar
          open={open}
          autoHideDuration={2000}
          onClose={() => setOpen(false)}
          message="Car deleted"
        />
      </>
    );
  }
}

export default Carlist;
