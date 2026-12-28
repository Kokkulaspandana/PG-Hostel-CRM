package com.pghostelcrm.controller;
import com.pghostelcrm.model.*;
import com.pghostelcrm.repository.*;
import org.springframework.web.bind.annotation.*;
import java.util.List;
@RestController @RequestMapping("/api") @CrossOrigin(origins="*")
public class CrmController {
    private final RoomRepository rooms; private final ExpenseRepository expenses;
    private final PaymentRecordRepository payments; private final PgSettingsRepository settings;
    public CrmController(RoomRepository r,ExpenseRepository e,PaymentRecordRepository p,PgSettingsRepository s){
        rooms=r;expenses=e;payments=p;settings=s;}
    @GetMapping("/rooms") public List<Room> rooms(){return rooms.findAll();}
    @PutMapping("/rooms/bulk") public List<Room> roomsBulk(@RequestBody List<Room> list){rooms.deleteAll();return rooms.saveAll(list);}
    @GetMapping("/expenses") public List<Expense> expenses(){return expenses.findAll();}
    @PutMapping("/expenses/bulk") public List<Expense> expensesBulk(@RequestBody List<Expense> list){expenses.deleteAll();return expenses.saveAll(list);}
    @GetMapping("/payments") public List<PaymentRecord> payments(){return payments.findAll();}
    @PutMapping("/payments/bulk") public List<PaymentRecord> paymentsBulk(@RequestBody List<PaymentRecord> list){payments.deleteAll();return payments.saveAll(list);}
    @GetMapping("/settings") public PgSettings settings(){return settings.findById(1L).orElseGet(PgSettings::new);}
    @PutMapping("/settings") public PgSettings saveSettings(@RequestBody PgSettings s){s.setId(1L);return settings.save(s);}
    @GetMapping("/health") public String health(){return "PG Hostel CRM API is running";}
}
