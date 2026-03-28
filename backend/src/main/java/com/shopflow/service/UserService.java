package com.shopflow.service;

import com.shopflow.dto.request.AddressRequest;
import com.shopflow.dto.response.*;
import com.shopflow.entity.*;
import com.shopflow.exception.*;
import com.shopflow.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final AddressRepository addressRepository;

    @Transactional(readOnly = true)
    public UserResponse findById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur", id));
        return toResponse(user);
    }

    @Transactional(readOnly = true)
    public Page<UserResponse> findAll(int page, int size) {
        return userRepository.findAll(PageRequest.of(page, size)).map(this::toResponse);
    }

    @Transactional
    public void toggleActive(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur", id));
        user.setActif(!user.isActif());
        userRepository.save(user);
    }

    @Transactional
    public AddressResponse addAddress(Long userId, AddressRequest.Create request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur", userId));
        if (request.isPrincipal()) {
            addressRepository.findByUserIdAndPrincipalTrue(userId)
                    .ifPresent(a -> { a.setPrincipal(false); addressRepository.save(a); });
        }
        Address address = Address.builder()
                .user(user).rue(request.getRue()).ville(request.getVille())
                .codePostal(request.getCodePostal()).pays(request.getPays())
                .principal(request.isPrincipal()).build();
        address = addressRepository.save(address);
        return toAddressResponse(address);
    }

    @Transactional
    public void deleteAddress(Long userId, Long addressId) {
        Address address = addressRepository.findById(addressId)
                .orElseThrow(() -> new ResourceNotFoundException("Adresse", addressId));
        if (!address.getUser().getId().equals(userId)) throw new BusinessException("Cette adresse ne vous appartient pas");
        addressRepository.delete(address);
    }

    @Transactional(readOnly = true)
    public List<AddressResponse> getAddresses(Long userId) {
        return addressRepository.findByUserId(userId).stream().map(this::toAddressResponse).collect(Collectors.toList());
    }

    public UserResponse toResponse(User u) {
        List<AddressResponse> addresses = u.getAddresses().stream().map(this::toAddressResponse).collect(Collectors.toList());
        SellerProfileResponse spResp = null;
        if (u.getSellerProfile() != null) {
            SellerProfile sp = u.getSellerProfile();
            spResp = SellerProfileResponse.builder()
                    .id(sp.getId()).userId(u.getId()).nomBoutique(sp.getNomBoutique())
                    .description(sp.getDescription()).logo(sp.getLogo()).note(sp.getNote()).build();
        }
        return UserResponse.builder()
                .id(u.getId()).email(u.getEmail()).prenom(u.getPrenom()).nom(u.getNom())
                .role(u.getRole()).actif(u.isActif()).dateCreation(u.getDateCreation())
                .addresses(addresses).sellerProfile(spResp).build();
    }

    private AddressResponse toAddressResponse(Address a) {
        return AddressResponse.builder()
                .id(a.getId()).rue(a.getRue()).ville(a.getVille())
                .codePostal(a.getCodePostal()).pays(a.getPays()).principal(a.isPrincipal()).build();
    }
}
