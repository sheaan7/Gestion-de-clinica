"""Desde la raíz del repositorio: python -m pytest servicio_autenticacion/pruebas"""
from sqlalchemy import create_engine
from sqlalchemy.orm import Session

from servicio_autenticacion.base_datos.conexion import Base
from servicio_autenticacion.esquemas.usuario_esquema import RegistroRequest
from servicio_autenticacion.modelos.usuario import Usuario
from servicio_autenticacion.servicios.servicio_autenticacion import ServicioAutenticacion


def test_el_registro_publico_nunca_crea_administradores():
    motor = create_engine("sqlite://")
    Base.metadata.create_all(motor)
    datos = RegistroRequest(
        **{"email": "eva@example.com", "nombre": "Eva", "contraseña": "MiContraseña@2024", "rol": "admin"}
    )
    with Session(motor) as sesion:
        ServicioAutenticacion(sesion).registrar_usuario(datos)
        assert sesion.query(Usuario).one().rol == "usuario"
