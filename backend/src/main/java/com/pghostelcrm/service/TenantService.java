package com.pghostelcrm.service;
import com.pghostelcrm.model.Tenant;
import com.pghostelcrm.repository.TenantRepository;
import org.springframework.stereotype.Service;
import java.util.List;
@Service
public class TenantService {
    private final TenantRepository repo;
    public TenantService(TenantRepository repo){this.repo=repo;}
    public List<Tenant> all(){return repo.findAll();}
    public Tenant add(Tenant t){if(t.getId()==null)t.setId(System.currentTimeMillis());return repo.save(t);}
    public List<Tenant> dues(){return repo.findAll().stream().filter(t->!t.isPaid()).toList();}
    public Tenant markPaid(Long id){Tenant t=repo.findById(id).orElseThrow();t.setPaid(true);return repo.save(t);}
    public List<Tenant> replaceAll(List<Tenant> list){repo.deleteAll();return repo.saveAll(list);}
    public void delete(Long id){repo.deleteById(id);}
}
