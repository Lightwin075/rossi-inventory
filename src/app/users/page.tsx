'use client';

import React, { useState, useEffect } from 'react';
import DashboardLayout from '@/components/Layout/DashboardLayout';
import EnhancedTable from '@/components/UI/EnhancedTable';
import Button from '@/components/UI/Button';
import { 
  UserIcon,
  PlusIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  PencilIcon,
  LockClosedIcon
} from '@heroicons/react/24/outline';
import { useDataLoader } from '@/hooks/useDataLoader';
import { useForm } from '@/hooks/useForm';
import Modal from '@/components/UI/Modal';
import Form from '@/components/UI/Form';
import LoadingSpinner from '@/components/UI/LoadingSpinner';
import ConfirmModal from '@/components/UI/ConfirmModal';
import { useToast } from '@/components/UI/ToastProvider';

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  isActive: boolean;
  role: {
    name: string;
    type: string;
  };
  lastLogin: string | null;
  createdAt: string;
}

export default function UsersPage() {
  const { addToast } = useToast();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isResetPasswordModalOpen, setIsResetPasswordModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  
  // Load users data
  const {
    data: users,
    loading,
    error,
    refresh,
    setSearchTerm: setDataLoaderSearchTerm
  } = useDataLoader<User>({
    endpoint: '/api/users',
    pageSize: 10
  });
  
  // Form for creating/editing users
  const userForm = useForm({
    initialValues: {
      email: '',
      firstName: '',
      lastName: '',
      phone: '',
      roleId: '',
      isActive: true,
      password: '',
      confirmPassword: ''
    }
  });
  
  // Update search term in data loader
  useEffect(() => {
    setDataLoaderSearchTerm(searchTerm);
  }, [searchTerm, setDataLoaderSearchTerm]);
  
  // Handle search
  const handleSearch = (term: string) => {
    setSearchTerm(term);
  };
  
  // Handle create user
  const handleCreateUser = () => {
    setSelectedUser(null);
    userForm.resetForm();
    setIsFormOpen(true);
  };
  
  // Handle edit user
  const handleEditUser = (user: User) => {
    setSelectedUser(user);
    userForm.setFieldValue('email', user.email);
    userForm.setFieldValue('firstName', user.firstName);
    userForm.setFieldValue('lastName', user.lastName);
    userForm.setFieldValue('phone', user.phone || '');
    userForm.setFieldValue('roleId', user.role.type);
    userForm.setFieldValue('isActive', user.isActive);
    setIsFormOpen(true);
  };
  
  // Handle delete user
  const handleDeleteUser = (user: User) => {
    setSelectedUser(user);
    setIsDeleteModalOpen(true);
  };
  
  // Handle reset password
  const handleResetPassword = (user: User) => {
    setSelectedUser(user);
    setIsResetPasswordModalOpen(true);
  };
  
  // Confirm delete user
  const confirmDeleteUser = async () => {
    if (!selectedUser) return;
    
    try {
      // In a real implementation, you would call an API endpoint
      // await api.delete(`/api/users/${selectedUser.id}`);
      
      // For simulation, we'll just wait a bit
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      addToast({
        type: 'success',
        title: 'Usuario eliminado',
        message: 'El usuario se ha eliminado correctamente'
      });
      
      setIsDeleteModalOpen(false);
      refresh();
    } catch (error) {
      addToast({
        type: 'error',
        title: 'Error',
        message: 'No se pudo eliminar el usuario'
      });
    }
  };
  
  // Confirm reset password
  const confirmResetPassword = async () => {
    if (!selectedUser) return;
    
    try {
      // In a real implementation, you would call an API endpoint
      // await api.post(`/api/users/${selectedUser.id}/reset-password`);
      
      // For simulation, we'll just wait a bit
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      addToast({
        type: 'success',
        title: 'Contraseña restablecida',
        message: 'La contraseña se ha restablecido correctamente'
      });
      
      setIsResetPasswordModalOpen(false);
    } catch (error) {
      addToast({
        type: 'error',
        title: 'Error',
        message: 'No se pudo restablecer la contraseña'
      });
    }
  };
  
  // Handle form submit
  const handleFormSubmit = async (data: any) => {
    try {
      if (selectedUser) {
        // Update existing user
        // await api.put(`/api/users/${selectedUser.id}`, data);
        addToast({
          type: 'success',
          title: 'Usuario actualizado',
          message: 'El usuario se ha actualizado correctamente'
        });
      } else {
        // Create new user
        // await api.post('/api/users', data);
        addToast({
          type: 'success',
          title: 'Usuario creado',
          message: 'El usuario se ha creado correctamente'
        });
      }
      
      setIsFormOpen(false);
      refresh();
    } catch (error) {
      addToast({
        type: 'error',
        title: 'Error',
        message: 'No se pudo guardar el usuario'
      });
    }
  };
  
  // Get role badge
  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'SUPER_ADMIN':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-100">
          Super Admin
        </span>;
      case 'ADMIN':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100">
          Admin
        </span>;
      case 'WAREHOUSE':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100">
          Almacén
        </span>;
      case 'PRODUCTION':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100">
          Producción
        </span>;
      default:
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-100">
          {role}
        </span>;
    }
  };
  
  // Table columns
  const columns = [
    {
      key: 'name',
      label: 'Nombre',
      render: (_: any, row: User) => (
        <div>
          <div className="text-sm font-medium text-gray-900 dark:text-white">
            {row.firstName} {row.lastName}
          </div>
          <div className="text-sm text-gray-500 dark:text-gray-400">
            {row.email}
          </div>
        </div>
      )
    },
    {
      key: 'role',
      label: 'Rol',
      render: (value: any) => getRoleBadge(value.type)
    },
    {
      key: 'phone',
      label: 'Teléfono',
      render: (value: string) => (
        <div className="text-sm text-gray-900 dark:text-white">
          {value || 'N/A'}
        </div>
      )
    },
    {
      key: 'lastLogin',
      label: 'Último Inicio de Sesión',
      render: (value: string) => (
        <div className="text-sm text-gray-900 dark:text-white">
          {value ? new Date(value).toLocaleDateString('es-ES') : 'Nunca'}
        </div>
      )
    },
    {
      key: 'isActive',
      label: 'Estado',
      render: (value: boolean) => (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
          value 
            ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100' 
            : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100'
        }`}>
          {value ? 'Activo' : 'Inactivo'}
        </span>
      )
    },
    {
      key: 'actions',
      label: 'Acciones',
      render: (_: any, row: User) => (
        <div className="flex space-x-2">
          <Button
            size="sm"
            variant="secondary"
            onClick={() => handleEditUser(row)}
          >
            <PencilIcon className="h-4 w-4 mr-1" />
            Editar
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => handleResetPassword(row)}
          >
            <LockClosedIcon className="h-4 w-4 mr-1" />
            Restablecer
          </Button>
          <Button
            size="sm"
            variant="danger"
            onClick={() => handleDeleteUser(row)}
          >
            Eliminar
          </Button>
        </div>
      )
    }
  ];
  
  // Form fields
  const formFields = [
    {
      name: 'email',
      label: 'Email',
      type: 'email',
      placeholder: 'Ingrese el email',
      required: true
    },
    {
      name: 'firstName',
      label: 'Nombre',
      type: 'text',
      placeholder: 'Ingrese el nombre',
      required: true
    },
    {
      name: 'lastName',
      label: 'Apellido',
      type: 'text',
      placeholder: 'Ingrese el apellido',
      required: true
    },
    {
      name: 'phone',
      label: 'Teléfono',
      type: 'text',
      placeholder: 'Ingrese el teléfono'
    },
    {
      name: 'roleId',
      label: 'Rol',
      type: 'select',
      placeholder: 'Seleccione un rol',
      options: [
        { value: 'SUPER_ADMIN', label: 'Super Admin' },
        { value: 'ADMIN', label: 'Admin' },
        { value: 'WAREHOUSE', label: 'Almacén' },
        { value: 'PRODUCTION', label: 'Producción' }
      ],
      required: true
    },
    {
      name: 'isActive',
      label: 'Estado',
      type: 'checkbox',
      options: [
        { value: 'true', label: 'Activo' }
      ]
    },
    ...(selectedUser ? [] : [
      {
        name: 'password',
        label: 'Contraseña',
        type: 'password',
        placeholder: 'Ingrese la contraseña',
        required: true
      },
      {
        name: 'confirmPassword',
        label: 'Confirmar Contraseña',
        type: 'password',
        placeholder: 'Confirme la contraseña',
        required: true
      }
    ])
  ];
  
  if (error) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="text-red-500 text-xl font-medium mb-2">Error</div>
            <div className="text-gray-600 dark:text-gray-400">{error}</div>
            <Button onClick={refresh} className="mt-4">Reintentar</Button>
          </div>
        </div>
      </DashboardLayout>
    );
  }
  
  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Usuarios</h1>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
              Gestiona los usuarios del sistema
            </p>
          </div>
          <Button onClick={handleCreateUser}>
            <PlusIcon className="h-5 w-5 mr-2" />
            Nuevo Usuario
          </Button>
        </div>
        
        {/* Search and Filters */}
        <div className="bg-white shadow rounded-lg p-6 dark:bg-background dark:border dark:border-border">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Buscar
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm dark:bg-background dark:border-border dark:text-foreground"
                  placeholder="Buscar usuarios..."
                  value={searchTerm}
                  onChange={(e) => handleSearch(e.target.value)}
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Rol
              </label>
              <select
                value={filterRole}
                onChange={(e) => setFilterRole(e.target.value)}
                className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm dark:bg-background dark:border-border dark:text-foreground"
              >
                <option value="all">Todos los roles</option>
                <option value="SUPER_ADMIN">Super Admin</option>
                <option value="ADMIN">Admin</option>
                <option value="WAREHOUSE">Almacén</option>
                <option value="PRODUCTION">Producción</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Estado
              </label>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm dark:bg-background dark:border-border dark:text-foreground"
              >
                <option value="all">Todos</option>
                <option value="true">Activo</option>
                <option value="false">Inactivo</option>
              </select>
            </div>
            <div className="flex items-end">
              <Button variant="secondary">
                <FunnelIcon className="h-5 w-5 mr-2" />
                Aplicar filtros
              </Button>
            </div>
          </div>
        </div>
        
        {/* Users Table */}
        <EnhancedTable
          columns={columns}
          data={users}
          loading={loading}
          emptyMessage="No se encontraron usuarios"
        />
        
        {/* Modals */}
        <Modal
          isOpen={isFormOpen}
          onClose={() => setIsFormOpen(false)}
          title={selectedUser ? "Editar Usuario" : "Crear Usuario"}
        >
          <Form
            fields={formFields}
            onSubmit={handleFormSubmit}
            onCancel={() => setIsFormOpen(false)}
          />
        </Modal>
        
        <ConfirmModal
          isOpen={isDeleteModalOpen}
          onClose={() => setIsDeleteModalOpen(false)}
          onConfirm={confirmDeleteUser}
          title="Eliminar Usuario"
          message="¿Estás seguro de que deseas eliminar este usuario? Esta acción no se puede deshacer."
          confirmText="Eliminar"
          cancelText="Cancelar"
        />
        
        <ConfirmModal
          isOpen={isResetPasswordModalOpen}
          onClose={() => setIsResetPasswordModalOpen(false)}
          onConfirm={confirmResetPassword}
          title="Restablecer Contraseña"
          message="¿Estás seguro de que deseas restablecer la contraseña de este usuario? Se enviará un correo con las instrucciones."
          confirmText="Restablecer"
          cancelText="Cancelar"
        />
      </div>
    </DashboardLayout>
  );
}