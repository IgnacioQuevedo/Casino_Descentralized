//SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

import "./IWildcardType.sol";

/// @dev NFT interface
interface IWildcard {

    /// @notice Metadata del Wildcard
    struct WildcardMetadata {
        /// @dev Identificador de la apuesta vinculada al Wildcard
        uint256 betId;
        /// @dev Tipo de Wildcard
        WildcardType wildcardType;
    }

    /// @dev Events

    /// @notice Define un evento llamado "Transfer" que se activará cuando los tokens sean transferidos
    /// @dev En la creación de nuevos tokens, se activa con la dirección `from` establecida como dirección cero
    /// @dev En la destruccion de tokens, se activa con la dirección `to` establecida como dirección cero
    /// @param _from La dirección del remitente. Este campo debe estar indexado.
    /// @param _to La dirección del destinatario. Este campo debe estar indexado.
    /// @param _value La cantidad de tokens transferidos

    /// @notice Define un evento llamado "Approval" que se activará en cualquier llamada exitosa al método `approve`
    /// @param _owner La dirección del propietario. Este campo debe estar indexado.
    /// @param _spender La dirección del autorizado. Este campo debe estar indexado.
    /// @param _value La cantidad de tokens aprobados

    /// @notice Devuelve el nombre de la colección NFT
    function name() external view returns (string memory _name);
    /// @notice Devuelve el símbolo de la colección NFT
    function symbol() external view returns (string memory _symbol);
    /// @notice Devuelve el tokenURI de la colección NFT
    function tokenURI() external view returns (string memory _tokenURI);
    /// @notice Devuelve el suministro total de la colección NFT
    function totalSupply() external view returns (uint256);
    /// @notice Devuelve la cantidad de NFT que posee cada cuenta
    function balanceOf(address _owner) external view returns (uint256);
    /// @notice Devuelve la dirección del propietario para cada índice de token
    function ownerOf(uint256 _tokenId) external view returns (address);
    /// @notice Devuelve la dirección aprobada para administrar en nombre de un propietario de NFT el token de índice indicado
    function allowance(uint256 _tokenId) external view returns (address);
    /// @notice Devuelve si la dirección indicada es un operador para el propietario indicado
    function operator(address _owner, address _operator) external view returns (bool);
    /// @notice Devuelve los metadatos del Wildcard (WildcardMetadata) para cada índice de token
    function getMetadata(uint256 _tokenId) external view returns (WildcardMetadata memory);
    /// @notice Devuelve la dirección del contrato de apuestas
    /// @dev Esta dirección debe establecerse en el constructor del contrato
    function bettingContract() external view returns (address);
    /// @notice Devuelve el precio de un Wildcard
    function mintPrice(WildcardType _WildcardType) external view returns (uint256);
    /// @notice Establece el precio de un Wildcard
    /// @dev Revertir si el remitente no es `BettingContract`. Mensaje: "Only_Betting_Contract"
    /// @dev Revertir si _WildcardType es invalido con "Invalid_WildcardType"
    /// @dev Revertir si _mintprice es cero con "Invalid_mintprice"
    /// @param _WildcardType Tipo de Wildcard
    /// @param _mintprice Precio de acuñación
    function setMintPrice(WildcardType _WildcardType, uint256 _mintprice) external;
    /// @notice Transfiere la propiedad de un NFT desde la dirección del remitente a la dirección '_to'
    /// @dev Revertir si `_tokenId` no es un identificador de NFT válido con "Invalid_tokenId".
    /// @dev Revertir si `_to` es la dirección cero con "Invalid_address".
    /// @dev Revertir si el remitente no es el propietario actual con el mensaje "Not_the_owner".
    /// @dev Cuando la transferencia se completa, esta función verifica si `_to` es un contrato inteligente (tamaño de código > 0),
    /// si es así, llama a `onERC721Received` en `_to` y Revertir si el valor de retorno no es
    /// `bytes4(keccak256("onERC721Received(address,address,uint256,bytes)"))`, mensaje: "Invalid_contract".
    /// @dev Emitir el evento "Transfer" con los parámetros correspondientes.
    /// @param _to La dirección del nuevo propietario
    /// @param _tokenId El identificador de NFT a transferir
    function safeTransfer(address _to, uint256 _tokenId) external;
    /// @notice Transfiere la propiedad de un NFT desde la dirección '_from' a la dirección '_to'
    /// @dev Revertir si `_tokenId` no es un identificador de NFT válido con "Invalid_tokenId".
    /// @dev Revertir si `_to` es la dirección cero con "Invalid_address".
    /// @dev Revertir si `_from` no es el propietario actual con el mensaje "Not_the_owner".
    /// @dev Revertir a menos que el remitente sea el propietario actual o una dirección autorizada para el NFT, con el mensaje
    /// "Not_authorized".
    /// @dev Cuando la transferencia se completa, esta función verifica si `_to` es un contrato inteligente (tamaño de código > 0),
    /// si es así, llama a `onERC721Received` en `_to` y Revertir si el valor de retorno no es
    /// `bytes4(keccak256("onERC721Received(address,address,uint256,bytes)"))`, mensaje: "Invalid_contract".
    /// @dev Emitir el evento "Transfer" con los parámetros correspondientes.
    /// @param _from El propietario actual del NFT
    /// @param _to La dirección del nuevo propietario
    /// @param _tokenId El identificador de NFT a transferir
    function safeTransferFrom(address _from, address _to, uint256 _tokenId) external;
    /// @notice Cambia o reafirma la dirección aprobada para administrar un NFT
    /// @dev La dirección cero indica que no hay dirección aprobada.
    /// @dev Revertir si `_tokenId` no es un identificador de NFT válido. Mensaje: "Invalid_tokenId".
    /// @dev Revertir a menos que `msg.sender` sea el propietario actual de NFT o una dirección autorizada del NFT.
    /// Mensaje "Not_authorized".
    /// @dev Emitir el evento "Approval" con los parámetros correspondientes.
    /// @param _approved El nuevo administrador de NFT
    /// @param _tokenId El identificador de NFT a transferir
    function approve(address _approved, uint256 _tokenId) external;
    /// @notice Agrega un address como operador de todos los NFT del propietario
    /// @dev Revertir si `_operator` es la dirección cero. Mensaje: "Invalid_Operator"
    /// @param _operator La dirección del operador
    /// @param _approved True si el operador está aprobado, false en caso contrario
    function setApprovalForAll(address _operator, bool _approved) external;
    /// @notice Acuña un nuevo NFT Wildcard
    /// @dev Revertir si `_to` es la dirección cero. Mensaje: "Invalid_to"
    /// @dev Revertir si `_amount` es cero. Mensaje: "Invalid_amount"
    /// @dev Revertir si el remitente no es `BettingContract`. Mensaje: "Only_Betting_Contract"
    /// @dev Revertir si el periodo de apuesta al que pertenece el certificado aun no tiene un resultado. Mensaje "Bet_not_resolved"
    /// @dev Cuando la acuñación se completa, esta función verifica si `_to` es un contrato inteligente (tamaño de código > 0),
    /// si es así, llama a `onERC721Received` en `_to` y Revertir si el valor de retorno no es
    /// `bytes4(keccak256("onERC721Received(address,address,uint256,bytes)"))`, mensaje: "Invalid_contract".
    /// @dev Emitir el evento "Transfer" con from en cero.
    /// @param _to La dirección del nuevo propietario
    /// @param _betId Identificador de la apuesta vinculada al Wildcard
    /// @param _wildcardType Tipo de Wildcard
    function mint(address _to, uint256 _betId, WildcardType _wildcardType) external;
    /// @notice Quema el Wildcard indicado
    /// @dev Revertir si el remitente no es `BettingContract`. Mensaje: "Only_Betting_Contract"
    /// @dev Revertir si `_tokenId` no es un identificador de NFT válido con "Invalid_tokenId".
    /// @dev Revertir si el certificado de apuesta aún no tiene resultado con "Bet_not_resolved".
    /// @dev Emitir el evento "Transfer" con los parámetros correspondientes.
    /// @dev Al finalizar no deben quedar metadatos del certificado en el contrato
    /// @param _tokenId El identificador de NFT
    function burn(uint256 _tokenId) external;
    /// @dev Devuelve el índice del último token acuñado
    function currentTokenID() external view returns (uint256 _currentTokenID);
}