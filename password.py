import bcrypt
import mysql.connector
from mysql.connector import Error
import getpass

def generate_hash_only():
    """Solo genera el hash sin conectar a la base de datos"""
    print('\n' + '='*50)
    print('GENERADOR DE HASH DE CONTRASEÑA')
    print('='*50)
    
    password = input('\nIngresa la contraseña: ')
    
    # Generar hash
    hashed = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt())
    hash_string = hashed.decode('utf-8')
    
    print('\n' + '='*50)
    print('✅ Hash generado exitosamente!')
    print('='*50)
    print(f'\nContraseña original: {password}')
    print(f'\nHash generado:\n{hash_string}')
    print('\n' + '='*50)
    print('\nSQL para actualizar manualmente:')
    print(f"UPDATE users SET password = '{hash_string}' WHERE email = 'admin@gmail.com';")
    print('='*50 + '\n')

def update_password_in_db():
    """Actualiza la contraseña directamente en la base de datos"""
    print('\n' + '='*50)
    print('ACTUALIZAR CONTRASEÑA DE ADMIN EN BD')
    print('='*50)
    
    # Configuración de la base de datos
    print('\n--- Configuración de MySQL ---')
    db_host = input('Host (default: localhost): ') or 'localhost'
    db_port = input('Puerto (default: 3306): ') or '3306'
    db_user = input('Usuario (default: root): ') or 'root'
    db_password = getpass.getpass('Contraseña de MySQL (presiona Enter si está vacía): ')
    db_name = input('Nombre de BD (default: emolearn): ') or 'emolearn'
    
    # Email del usuario a actualizar
    email = input('\nEmail del usuario (default: admin@gmail.com): ') or 'admin@gmail.com'
    
    # Nueva contraseña
    new_password = input('Nueva contraseña: ')
    confirm_password = input('Confirma la contraseña: ')
    
    if new_password != confirm_password:
        print('\n❌ Las contraseñas no coinciden!')
        return
    
    try:
        # Conectar a la base de datos
        connection = mysql.connector.connect(
            host=db_host,
            port=int(db_port),
            user=db_user,
            password=db_password,
            database=db_name
        )

        if connection.is_connected():
            cursor = connection.cursor()
            
            # Generar hash
            hashed_password = bcrypt.hashpw(new_password.encode('utf-8'), bcrypt.gensalt())
            hash_string = hashed_password.decode('utf-8')
            
            # Verificar si el usuario existe
            cursor.execute("SELECT id, first_name, last_name FROM users WHERE email = %s", (email,))
            user = cursor.fetchone()
            
            if not user:
                print(f'\n❌ No se encontró ningún usuario con el email: {email}')
                return
            
            # Actualizar contraseña
            query = "UPDATE users SET password = %s WHERE email = %s"
            cursor.execute(query, (hash_string, email))
            connection.commit()
            
            print('\n' + '='*50)
            print('✅ Contraseña actualizada exitosamente!')
            print('='*50)
            print(f'\nUsuario: {user[1]} {user[2]}')
            print(f'Email: {email}')
            print(f'Nueva contraseña: {new_password}')
            print(f'\nHash generado:\n{hash_string}')
            print('='*50 + '\n')

    except Error as e:
        print(f'\n❌ Error de MySQL: {e}')
    
    finally:
        if connection.is_connected():
            cursor.close()
            connection.close()
            print('Conexión cerrada.\n')

def main():
    print('\n' + '='*50)
    print('GESTOR DE CONTRASEÑAS - EMOLEARN')
    print('='*50)
    print('\nSelecciona una opción:')
    print('1. Solo generar hash (sin conectar a BD)')
    print('2. Actualizar contraseña en la base de datos')
    print('3. Salir')
    
    opcion = input('\nOpción: ')
    
    if opcion == '1':
        generate_hash_only()
    elif opcion == '2':
        update_password_in_db()
    elif opcion == '3':
        print('\n¡Hasta luego!\n')
    else:
        print('\n❌ Opción inválida')

if __name__ == '__main__':
    main()