package com.pghostelcrm.repository;
import com.pghostelcrm.model.PaymentRecord;
import org.springframework.data.jpa.repository.JpaRepository;
public interface PaymentRecordRepository extends JpaRepository<PaymentRecord,Long> {}
