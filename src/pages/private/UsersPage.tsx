import { Box } from "@mui/material"
import { UserHeader } from "../../components/users/UserHeader"
import { useState, useEffect } from "react";
import type { UserFilterStatusType, UserType } from "../../components/users/type";
import { UserFilter } from '../../components/users/UserFilter';
import { UserTabla } from '../../components/users/UserTable';
import type { GridPaginationModel, GridSortModel } from "@mui/x-data-grid";
import { UserDialog, type UserActionState } from '../../components/users/UserDialog';
import { errorHelper, hanleZodError } from '../../helpers';
import { useAlert, useAxios } from '../../hooks';
import { schemaUser, type UserFormValues } from '../../models';


export const UsersPage = () => {
    const { showAlert } = useAlert();
      const axios = useAxios();
  const [openDialog, setOpenDialog] = useState(false);
  const [user, setUser] = useState<UserType | null>(null);
   const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<UserFilterStatusType>('all');
    const [total, setTotal] = useState(0);
    const [paginationModel, setPaginationModel] = useState<GridPaginationModel>({
      page: 1,
      pageSize: 10,
    });
    const [sortModel, setSortModel] = useState<GridSortModel>([]);
   const [users, setUsers] = useState<UserType[]>([]);
  
    useEffect(() => {
      listUserApi();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [search, filterStatus, paginationModel, sortModel]);
  
    const listUserApi = async () => {
      try {
        const orderBy = sortModel[0]?.field;
        const orderDir = sortModel[0]?.sort;
        const response = await axios.get('/users', {
          params: {
            page: paginationModel.page + 1,
            limit: paginationModel.pageSize,
            orderBy,
            orderDir,
            search,
            status: filterStatus === 'all' ? undefined : filterStatus,
          },
        });
        setUsers(response.data.data);
        setTotal(response.data.total);
      } catch (error) {
        showAlert(errorHelper(error), 'error');
      }
    };

  const handleOpenCreateDialog = () => {
    setOpenDialog(true);
    setUser(null);
  };

  const handleDelete = async (id: number) => {
    try {
      const confirmed = window.confirm('¿Estas seguro de eliminar?');
      if (!confirmed) return;

      await axios.delete(`/users/${id}`);
      showAlert('Usuario eliminada', 'success');
      listUserApi();
    } catch (error) {
      showAlert(errorHelper(error), 'error');
    }
  };

    const handleDone = async (id: number, status: string) => {
      try {
        const confirmed = window.confirm(
          '¿Cambiar el estado del Usuario?'
        );
        if (!confirmed) return;

        const newStatus = status === 'active' ? 'inactive' : 'active';
  
        await axios.patch(`/users/${id}`, { status: newStatus });
        showAlert('Usuario modificado', 'success');
        listUserApi();
      } catch (error) {
        showAlert(errorHelper(error), 'error');
      }
    };

    
      const handleOpenEditDialog = (user: UserType) => {
        setOpenDialog(true);
        setUser(user);
      };
    
      const handleCreateEdit = async (
        _: UserActionState | undefined,
        formdata: FormData
      ) => {
        const rawData = {
          username: formdata.get('username') as string,
          password: formdata.get('password') as string,
          confirmPassword: formdata.get('confirmPassword') as string,
        };
    
        try {
          schemaUser.parse(rawData);
          if (user?.id) {
            await axios.put(`/users/${user.id}`, rawData);
            showAlert('Usuario editado', 'success');
          } else {
            await axios.post('/users', rawData);
            showAlert('Usuario creado', 'success');
          }
          listUserApi();
          handleCloseDialog();
          return;
        } catch (error) {
          const err = hanleZodError<UserFormValues>(error, rawData);
          showAlert(err.message, 'error');
          return err;
        }
      };
  
  const handleCloseDialog = () => {
    setOpenDialog(false);
    setUser(null);
  };

  return (
    <Box sx={{ width: '100%'}} >
      <UserHeader handleOpenCreateDialog={handleOpenCreateDialog} />

      {/* Barra de herramientas con filtros */}
      <UserFilter
        filterStatus={filterStatus}
        setFilterStatus={setFilterStatus}
        setSearch={setSearch}
      >
      </UserFilter>

      <UserTabla
        users={users}
        rowCount={total}
        paginationModel={paginationModel}
        setPaginationModel={setPaginationModel}
        sortModel={sortModel}
        setSortModel={setSortModel}
        handleDelete={handleDelete}
        handleDone={handleDone}
        handleOpenEditDialog={handleOpenEditDialog}
      >
      </UserTabla>

      <UserDialog
        open={openDialog}
        user={user}
        onClose={handleCloseDialog}
        handleCreateEdit={handleCreateEdit}
      >
      </UserDialog>

    </Box>
  )
}
