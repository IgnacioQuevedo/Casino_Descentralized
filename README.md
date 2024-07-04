# Obligatorio - Taller de Tecnologías 2

## Integrantes
- Felipe Ghione (230262)
- Ignacio Quevedo (271557)
- German Ramos (269702)

link al video: 

## Tutor
Itay Brenner

## Descripción del Proyecto
El proyecto consiste en aplicar técnicas de programación de contratos inteligentes e interconexión mediante una aplicación descentralizada (Dapp). Utilizando las mejores prácticas de programación aprendidas durante la carrera, se busca diseñar una plataforma que brinde funciones valiosas para los usuarios.

El objetivo es modelar un sistema de tokens y contratos inteligentes para un mercado de apuestas sobre predicciones en el precio del Ether (ETH) basado en tecnología Blockchain. Para este ecosistema se utilizarán dos tipos de tokens, fungibles y no fungibles, siguiendo los estándares ERC-20 para tokens fungibles y ERC-721 para tokens no fungibles.

Los usuarios deberán comprar "Galeones", tokens fungibles ERC-20, para participar en apuestas. Posteriormente, los usuarios realizarán un staking de estos Galeones en el contrato del sistema para poder realizar apuestas, recibiendo como contraparte un certificado de apuesta en la forma de un NFT, token no fungible ERC-721. 

Una vez cerradas las apuestas, el monto acumulado de Galeones apostados se repartirá entre los ganadores en proporción a su monto apostado. Los ganadores deberán quemar sus certificados de apuestas para obtener los Galeones que han stakeado más las ganancias conseguidas. Los jugadores podrán redimir sus Galeones para obtener los ETH correspondientes, quemando parte o todos sus Galeones. El sistema cobrará comisiones sobre las ganancias en cada apuesta en la forma de Galeones y una comisión por retiro en la forma de ETH.

Además, existirán comodines en la forma de tokens no fungibles, que les serán otorgados a los usuarios que hayan perdido alguna apuesta, brindándoles ventajas sobre los demás apostadores. Estos comodines podrán ser intercambiados por un certificado de apuesta en la cual el usuario haya perdido, más una determinada cantidad de Galeones.

## Diagrama del proyecto

El diagrama hecho por nosotros en Astra y está suelto en el proyecto 'Diagrama del proyecto'.

## Pasos para el Setup del repositorio

Primero de todo nos debemos clonar el repositorio localmente con el comando git clone

## Pasos para hacer el deploy del proyecto

Para el deploy del proyecto debemos crear un archivo .env donde debemos definir nuestras sepolia accesspoint url, account address de spolia y la private key de la misma. Luego en el script de deploy.js debemos configurar lo mismo que tenemos en los tests de deploy donde tenemos que crear una instancia del contrato a deployar y llamar a la fabrica de contratos con el path del mismo que es donde lo tenemos ubicado en nuestro proyecto en la carpeta contracts, tambien le pasamos el signer que debemos definir antes llamando a ethers.getSigners().

## Requerimientos no cumplidos

El requerimiento no cumplido fue la implementacion del requiere que declara que se debe de revertir si el periodo de apuesta al que pertenece el certificado aun no tiene un resultado. Con el respectivo mensaje de "Bet_not_resolved".
Este requerimiento yace dentro de la función Mint del contrato WildCard. 
Citando lo pedido en la letra:  
" @dev Revertir si el periodo de apuesta al que pertenece el certificado aun no tiene un resultado. Mensaje "Bet_not_resolved" "

## Direcciones de los contratos

- BetCertificate: 0x8EcAE880c0959Daa8A8395AFc6e5F01CE5d635c7
- BettingContract: 0x41480bCC5a2BBd4f69DED0B946A274c6cfB9a209
- OwnersContract: 0x593E0CCe92aEE31DBB129ddd5Ae9a1C511ae61Eb
- WildCard: 0x3c159F6C50FeB0F972a87E9FB272fd16d3c08BE5  
- Galeon: 0x4a93185f41416314ae84f3f106Cb9Fdd5A41F4F1
